/* eslint-disable camelcase */
import { describe, expect, it, vi } from 'vitest';
import GetThreadDetailUseCase from '../GetThreadDetailUseCase.js';

describe('GetThreadDetailUseCase', () => {
  it('should call all repositories with correct arguments derived from previous results', async () => {
    const threadId = 'thread-123';

    const mockThread = {
      id: 'thread-123',
      title: 'sebuah thread',
      body: 'sebuah body thread',
      date: '2021-08-08T07:19:09.775Z',
      username: 'dicoding',
    };

    const mockComments = [
      {
        id: 'comment-123',
        username: 'johndoe',
        date: '2021-08-08T07:22:33.555Z',
        content: 'sebuah comment',
        is_delete: false,
      },
      {
        id: 'comment-456',
        username: 'dicoding',
        date: '2021-08-08T07:26:21.338Z',
        content: 'sebuah comment',
        is_delete: true,
      },
    ];

    const mockReplies = [
      {
        id: 'reply-123',
        comment_id: 'comment-123',
        content: 'sebuah balasan',
        date: '2021-08-08T07:59:48.766Z',
        username: 'johndoe',
        is_delete: false,
      },
      {
        id: 'reply-456',
        comment_id: 'comment-123',
        content: 'sebuah balasan',
        date: '2021-08-08T08:07:01.522Z',
        username: 'dicoding',
        is_delete: true,
      },
    ];

    const mockThreadRepository = {
      getThreadById: vi.fn().mockResolvedValue(mockThread),
    };
    const mockCommentRepository = {
      getCommentsByThreadId: vi.fn().mockResolvedValue(mockComments),
    };
    const mockReplyRepository = {
      getRepliesByCommentIds: vi.fn().mockResolvedValue(mockReplies),
    };

    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await getThreadDetailUseCase.execute(threadId);

    expect(mockThreadRepository.getThreadById).toHaveBeenCalledWith(threadId);

    expect(mockCommentRepository.getCommentsByThreadId).toHaveBeenCalledWith(
      threadId,
    );

    const expectedCommentIds = ['comment-123', 'comment-456'];
    expect(mockReplyRepository.getRepliesByCommentIds).toHaveBeenCalledWith(
      expectedCommentIds,
    );
  });

  it('should transform soft-deleted comments and replies to the correct display string', async () => {
    const threadId = 'thread-123';

    const mockComments = [
      {
        id: 'comment-123',
        username: 'johndoe',
        date: '2021-08-08T07:22:33.555Z',
        content: 'sebuah comment',
        is_delete: false,
      },
      {
        id: 'comment-456',
        username: 'dicoding',
        date: '2021-08-08T07:26:21.338Z',
        content: 'sebuah comment',
        is_delete: true,
      },
    ];

    const mockReplies = [
      {
        id: 'reply-123',
        comment_id: 'comment-123',
        content: 'sebuah balasan',
        date: '2021-08-08T07:59:48.766Z',
        username: 'johndoe',
        is_delete: false,
      },
      {
        id: 'reply-456',
        comment_id: 'comment-123',
        content: 'sebuah balasan',
        date: '2021-08-08T08:07:01.522Z',
        username: 'dicoding',
        is_delete: true,
      },
    ];

    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: {
        getThreadById: vi.fn().mockResolvedValue({
          id: threadId,
          title: 't',
          body: 'b',
          date: 'd',
          username: 'u',
        }),
      },
      commentRepository: {
        getCommentsByThreadId: vi.fn().mockResolvedValue(mockComments),
      },
      replyRepository: {
        getRepliesByCommentIds: vi.fn().mockResolvedValue(mockReplies),
      },
    });

    const threadDetail = await getThreadDetailUseCase.execute(threadId);

    const [activeComment, deletedComment] = threadDetail.comments;

    expect(activeComment.content).toBe('sebuah comment');
    expect(deletedComment.content).toBe('**komentar telah dihapus**');

    const [activeReply, deletedReply] = activeComment.replies;

    expect(activeReply.content).toBe('sebuah balasan');
    expect(deletedReply.content).toBe('**balasan telah dihapus**');

    expect(activeComment).not.toHaveProperty('is_delete');
    expect(activeReply).not.toHaveProperty('is_delete');
  });

  it('should nest replies under their correct parent comment', async () => {
    const mockComments = [
      {
        id: 'comment-123',
        username: 'johndoe',
        date: '2021-08-08T07:22:33.555Z',
        content: 'comment pertama',
        is_delete: false,
      },
      {
        id: 'comment-456',
        username: 'dicoding',
        date: '2021-08-08T07:26:21.338Z',
        content: 'comment kedua',
        is_delete: false,
      },
    ];

    const mockReplies = [
      {
        id: 'reply-123',
        comment_id: 'comment-123',
        content: 'balasan untuk comment pertama',
        date: '2021-08-08T07:59:48.766Z',
        username: 'dicoding',
        is_delete: false,
      },
      {
        id: 'reply-456',
        comment_id: 'comment-456',
        content: 'balasan untuk comment kedua',
        date: '2021-08-08T08:07:01.522Z',
        username: 'johndoe',
        is_delete: false,
      },
    ];

    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: {
        getThreadById: vi.fn().mockResolvedValue({
          id: 'thread-123',
          title: 't',
          body: 'b',
          date: 'd',
          username: 'u',
        }),
      },
      commentRepository: {
        getCommentsByThreadId: vi.fn().mockResolvedValue(mockComments),
      },
      replyRepository: {
        getRepliesByCommentIds: vi.fn().mockResolvedValue(mockReplies),
      },
    });

    const threadDetail = await getThreadDetailUseCase.execute('thread-123');

    const [firstComment, secondComment] = threadDetail.comments;

    expect(firstComment.replies).toHaveLength(1);
    expect(firstComment.replies[0].id).toBe('reply-123');

    expect(secondComment.replies).toHaveLength(1);
    expect(secondComment.replies[0].id).toBe('reply-456');
  });

  it('should throw error when thread does not exist', async () => {
    const mockThreadRepository = {
      getThreadById: vi
        .fn()
        .mockRejectedValue(new Error('thread tidak ditemukan')),
    };
    const mockCommentRepository = { getCommentsByThreadId: vi.fn() };
    const mockReplyRepository = { getRepliesByCommentIds: vi.fn() };

    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
    });

    await expect(getThreadDetailUseCase.execute('thread-xxx')).rejects.toThrow(
      'thread tidak ditemukan',
    );

    expect(mockCommentRepository.getCommentsByThreadId).not.toHaveBeenCalled();
    expect(mockReplyRepository.getRepliesByCommentIds).not.toHaveBeenCalled();
  });
});
