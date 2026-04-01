import AddComment from '../../Domains/comments/entities/AddComment.js';

export default class AddCommentUseCase {
  constructor({ commentRepository, threadRepository }) {
    this._commentRepository = commentRepository;
    this._threadRepository = threadRepository;
  }

  async execute(useCasePayload, threadId, owner) {
    await this._threadRepository.verifyThreadExists(threadId);
    const newComment = new AddComment({
      content: useCasePayload.content,
      threadId,
      owner,
    });
    return this._commentRepository.addComment(newComment);
  }
}
