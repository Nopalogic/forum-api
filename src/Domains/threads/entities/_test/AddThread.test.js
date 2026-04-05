import { describe, it, expect } from 'vitest';
import AddThread from '../AddThread.js';

describe('AddThread entities', () => {
  it('should throw error when payload did not contain needed property', () => {
    const payload = { title: 'title' };

    expect(() => new AddThread(payload)).toThrow(
      'ADD_THREAD.NOT_CONTAIN_NEEDED_PROPERTY',
    );
  });

  it('should throw error when payload did not meet data type specification', () => {
    const payload = { title: 123, body: true };

    expect(() => new AddThread(payload)).toThrow(
      'ADD_THREAD.NOT_MEET_DATA_TYPE_SPECIFICATION',
    );
  });

  it('should throw error when title exceeds character limit', () => {
    const payload = { title: 'a'.repeat(101), body: 'body' };

    expect(() => new AddThread(payload)).toThrow('ADD_THREAD.TITLE_LIMIT_CHAR');
  });

  it('should create addThread object correctly', () => {
    const payload = { title: 'sebuah thread', body: 'body thread' };

    const addThread = new AddThread(payload);

    expect(addThread.title).toEqual(payload.title);
    expect(addThread.body).toEqual(payload.body);
  });
});
