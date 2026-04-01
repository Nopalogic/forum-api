import { describe, it, expect } from 'vitest';
import AddComment from '../AddComment.js';

describe('AddComment entities', () => {
  it('should throw error when payload did not contain needed property', () => {
    const payload = { content: 'content' };
    expect(() => new AddComment(payload)).toThrow(
      'ADD_COMMENT.NOT_CONTAIN_NEEDED_PROPERTY',
    );
  });

  it('should throw error when payload did not meet data type specification', () => {
    const payload = { content: 123, threadId: true, owner: [] };
    expect(() => new AddComment(payload)).toThrow(
      'ADD_COMMENT.NOT_MEET_DATA_TYPE_SPECIFICATION',
    );
  });

  it('should create AddComment object correctly', () => {
    const payload = {
      content: 'sebuah comment',
      threadId: 'thread-123',
      owner: 'user-123',
    };
    const addComment = new AddComment(payload);
    expect(addComment.content).toEqual(payload.content);
    expect(addComment.threadId).toEqual(payload.threadId);
    expect(addComment.owner).toEqual(payload.owner);
  });
});
