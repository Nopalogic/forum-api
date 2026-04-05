import { describe, it, expect } from 'vitest';
import AddReply from '../AddReply.js';

describe('AddReply entities', () => {
  it('should throw error when payload did not contain needed property', () => {
    const payload = { content: 'content' };
    expect(() => new AddReply(payload)).toThrow(
      'NEW_REPLY.NOT_CONTAIN_NEEDED_PROPERTY',
    );
  });

  it('should throw error when payload did not meet data type specification', () => {
    const payload = { content: 123, commentId: true, owner: [] };
    expect(() => new AddReply(payload)).toThrow(
      'NEW_REPLY.NOT_MEET_DATA_TYPE_SPECIFICATION',
    );
  });

  it('should create AddReply object correctly', () => {
    const payload = {
      content: 'sebuah balasan',
      commentId: 'comment-123',
      owner: 'user-123',
    };
    const newReply = new AddReply(payload);
    expect(newReply.content).toEqual(payload.content);
    expect(newReply.commentId).toEqual(payload.commentId);
    expect(newReply.owner).toEqual(payload.owner);
  });
});
