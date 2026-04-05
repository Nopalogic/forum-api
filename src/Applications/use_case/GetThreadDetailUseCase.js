export const DELETED_COMMENT_CONTENT = '**komentar telah dihapus**';
export const DELETED_REPLY_CONTENT = '**balasan telah dihapus**';

export default class GetThreadDetailUseCase {
  constructor({ threadRepository, commentRepository, replyRepository }) {
    this._threadRepository = threadRepository;
    this._commentRepository = commentRepository;
    this._replyRepository = replyRepository;
  }

  async execute(threadId) {
    const thread = await this._threadRepository.getThreadById(threadId);
    const comments =
      await this._commentRepository.getCommentsByThreadId(threadId);

    const commentIds = comments.map((comment) => comment.id);
    const replies =
      await this._replyRepository.getRepliesByCommentIds(commentIds);

    thread.comments = comments.map((comment) =>
      this._mapComment(comment, replies),
    );

    return thread;
  }

  _mapComment(comment, allReplies) {
    const commentReplies = allReplies
      .filter((reply) => reply.comment_id === comment.id)
      .map((reply) => this._mapReply(reply));

    return {
      id: comment.id,
      username: comment.username,
      date: comment.date,
      replies: commentReplies,
      content: comment.is_delete ? DELETED_COMMENT_CONTENT : comment.content,
    };
  }

  _mapReply(reply) {
    return {
      id: reply.id,
      content: reply.is_delete ? DELETED_REPLY_CONTENT : reply.content,
      date: reply.date,
      username: reply.username,
    };
  }
}
