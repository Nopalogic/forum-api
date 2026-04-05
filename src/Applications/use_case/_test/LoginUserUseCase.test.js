import { describe, expect, it, vi } from 'vitest';
import AuthenticationRepository from '../../../Domains/authentications/AuthenticationRepository.js';
import UserRepository from '../../../Domains/users/UserRepository.js';
import AuthenticationTokenManager from '../../security/AuthenticationTokenManager.js';
import PasswordHash from '../../security/PasswordHash.js';
import LoginUserUseCase from '../LoginUserUseCase.js';

describe('LoginUserUseCase', () => {
  it('should orchestrate login action correctly', async () => {
    const useCasePayload = {
      username: 'dicoding',
      password: 'secret',
    };

    const mockUserRepository = new UserRepository();
    const mockAuthenticationRepository = new AuthenticationRepository();
    const mockAuthenticationTokenManager = new AuthenticationTokenManager();
    const mockPasswordHash = new PasswordHash();

    mockUserRepository.getPasswordByUsername = vi
      .fn()
      .mockResolvedValue('encrypted_password');
    mockPasswordHash.comparePassword = vi.fn().mockResolvedValue();
    mockUserRepository.getIdByUsername = vi.fn().mockResolvedValue('user-123');
    mockAuthenticationTokenManager.createAccessToken = vi
      .fn()
      .mockResolvedValue('access_token');
    mockAuthenticationTokenManager.createRefreshToken = vi
      .fn()
      .mockResolvedValue('refresh_token');
    mockAuthenticationRepository.addToken = vi.fn().mockResolvedValue();

    const loginUserUseCase = new LoginUserUseCase({
      userRepository: mockUserRepository,
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
      passwordHash: mockPasswordHash,
    });

    await loginUserUseCase.execute(useCasePayload);

    expect(mockUserRepository.getPasswordByUsername).toHaveBeenCalledWith(
      'dicoding',
    );

    expect(mockPasswordHash.comparePassword).toHaveBeenCalledWith(
      'secret',
      'encrypted_password',
    );

    expect(mockUserRepository.getIdByUsername).toHaveBeenCalledWith('dicoding');

    const expectedTokenPayload = { username: 'dicoding', id: 'user-123' };
    expect(
      mockAuthenticationTokenManager.createAccessToken,
    ).toHaveBeenCalledWith(expectedTokenPayload);
    expect(
      mockAuthenticationTokenManager.createRefreshToken,
    ).toHaveBeenCalledWith(expectedTokenPayload);

    expect(mockAuthenticationRepository.addToken).toHaveBeenCalledWith(
      'refresh_token',
    );
    expect(mockAuthenticationRepository.addToken).not.toHaveBeenCalledWith(
      'access_token',
    );
  });

  it('should verify password BEFORE generating tokens', async () => {
    const callOrder = [];

    const mockUserRepository = new UserRepository();
    const mockAuthenticationRepository = new AuthenticationRepository();
    const mockAuthenticationTokenManager = new AuthenticationTokenManager();
    const mockPasswordHash = new PasswordHash();

    mockUserRepository.getPasswordByUsername = vi
      .fn()
      .mockResolvedValue('encrypted_password');
    mockPasswordHash.comparePassword = vi.fn().mockImplementation(() => {
      callOrder.push('comparePassword');
      return Promise.resolve();
    });
    mockUserRepository.getIdByUsername = vi.fn().mockResolvedValue('user-123');
    mockAuthenticationTokenManager.createAccessToken = vi
      .fn()
      .mockImplementation(() => {
        callOrder.push('createAccessToken');
        return Promise.resolve('access_token');
      });
    mockAuthenticationTokenManager.createRefreshToken = vi
      .fn()
      .mockImplementation(() => {
        callOrder.push('createRefreshToken');
        return Promise.resolve('refresh_token');
      });
    mockAuthenticationRepository.addToken = vi.fn().mockResolvedValue();

    const loginUserUseCase = new LoginUserUseCase({
      userRepository: mockUserRepository,
      authenticationRepository: mockAuthenticationRepository,
      authenticationTokenManager: mockAuthenticationTokenManager,
      passwordHash: mockPasswordHash,
    });

    await loginUserUseCase.execute({
      username: 'dicoding',
      password: 'secret',
    });

    expect(callOrder[0]).toBe('comparePassword');
    expect(callOrder).toContain('createAccessToken');
    expect(callOrder).toContain('createRefreshToken');
  });
});
