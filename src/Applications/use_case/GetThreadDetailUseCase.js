export const DELETED_COMMENT_CONTENT = '**komentar telah dihapus**';
export const DELETED_REPLY_CONTENT = '**balasan telah dihapus**';

export default class GetThreadDetailUseCase {
  constructor({ threadRepository, commentRepository }) {
    this._threadRepository = threadRepository;
    this._commentRepository = commentRepository;
  }

  async execute(threadId) {
    const thread = await this._threadRepository.getThreadById(threadId);
    const comments =
      await this._commentRepository.getCommentsByThreadId(threadId);

    thread.comments = comments.map((comment) => this._mapComment(comment));

    return thread;
  }

  _mapComment(comment) {
    return {
      id: comment.id,
      username: comment.username,
      date: comment.date,
      content: comment.is_delete ? DELETED_COMMENT_CONTENT : comment.content,
    };
  }
}
