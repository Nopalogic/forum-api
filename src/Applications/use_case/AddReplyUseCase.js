import AddReply from '../../Domains/replies/entities/AddReply.js';

export default class AddReplyUseCase {
  constructor({ replyRepository, commentRepository, threadRepository }) {
    this._replyRepository = replyRepository;
    this._commentRepository = commentRepository;
    this._threadRepository = threadRepository;
  }

  async execute(useCasePayload, threadId, commentId, owner) {
    await this._threadRepository.verifyThreadExists(threadId);
    await this._commentRepository.verifyCommentExists(commentId);
    const newReply = new AddReply({
      content: useCasePayload.content,
      commentId,
      owner,
    });
    return this._replyRepository.addReply(newReply);
  }
}
