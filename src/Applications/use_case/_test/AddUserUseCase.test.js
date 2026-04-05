import { describe, expect, it, vi } from 'vitest';
import RegisterUser from '../../../Domains/users/entities/RegisterUser.js';
import UserRepository from '../../../Domains/users/UserRepository.js';
import PasswordHash from '../../security/PasswordHash.js';
import AddUserUseCase from '../AddUserUseCase.js';

describe('AddUserUseCase', () => {
  it('should orchestrate add user action correctly', async () => {
    const useCasePayload = {
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    };

    const mockUserRepository = new UserRepository();
    const mockPasswordHash = new PasswordHash();

    mockUserRepository.verifyAvailableUsername = vi.fn().mockResolvedValue();
    mockPasswordHash.hash = vi.fn().mockResolvedValue('encrypted_password');
    mockUserRepository.addUser = vi.fn().mockResolvedValue({
      id: 'user-123',
      username: 'dicoding',
      fullname: 'Dicoding Indonesia',
    });

    const addUserUseCase = new AddUserUseCase({
      userRepository: mockUserRepository,
      passwordHash: mockPasswordHash,
    });

    await addUserUseCase.execute(useCasePayload);

    expect(mockUserRepository.verifyAvailableUsername).toHaveBeenCalledWith(
      useCasePayload.username,
    );

    expect(mockPasswordHash.hash).toHaveBeenCalledWith(useCasePayload.password);

    expect(mockUserRepository.addUser).toHaveBeenCalledWith(
      new RegisterUser({
        username: useCasePayload.username,
        password: 'encrypted_password',
        fullname: useCasePayload.fullname,
      }),
    );
  });

  it('should check username availability BEFORE hashing the password', async () => {
    const callOrder = [];

    const mockUserRepository = new UserRepository();
    const mockPasswordHash = new PasswordHash();

    mockUserRepository.verifyAvailableUsername = vi.fn().mockImplementation(() => {
      callOrder.push('verifyAvailableUsername');
      return Promise.resolve();
    });
    mockPasswordHash.hash = vi.fn().mockImplementation(() => {
      callOrder.push('hash');
      return Promise.resolve('encrypted_password');
    });
    mockUserRepository.addUser = vi.fn().mockResolvedValue({
      id: 'user-123',
      username: 'dicoding',
      fullname: 'Dicoding Indonesia',
    });

    const addUserUseCase = new AddUserUseCase({
      userRepository: mockUserRepository,
      passwordHash: mockPasswordHash,
    });

    await addUserUseCase.execute({
      username: 'dicoding',
      password: 'secret',
      fullname: 'Dicoding Indonesia',
    });

    expect(callOrder).toEqual(['verifyAvailableUsername', 'hash']);
  });
});