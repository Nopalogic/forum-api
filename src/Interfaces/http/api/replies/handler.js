import AddReplyUseCase from '../../../../Applications/use_case/AddReplyUseCase.js';
import DeleteReplyUseCase from '../../../../Applications/use_case/DeleteReplyUseCase.js';

export default class RepliesHandler {
  constructor(container) {
    this._container = container;

    this.postReplyHandler = this.postReplyHandler.bind(this);
    this.deleteReplyHandler = this.deleteReplyHandler.bind(this);
  }

  async postReplyHandler(req, res, next) {
    try {
      const { id: credentialId } = req.auth.credentials;
      const { threadId, commentId } = req.params;
      const addReplyUseCase = this._container.getInstance(AddReplyUseCase.name);
      const addedReply = await addReplyUseCase.execute(
        req.body,
        threadId,
        commentId,
        credentialId,
      );

      res.status(201).json({
        status: 'success',
        data: { addedReply },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteReplyHandler(req, res, next) {
    try {
      const { id: credentialId } = req.auth.credentials;
      const { threadId, commentId, replyId } = req.params;
      const deleteReplyUseCase = this._container.getInstance(
        DeleteReplyUseCase.name,
      );
      await deleteReplyUseCase.execute(
        threadId,
        commentId,
        replyId,
        credentialId,
      );

      res.json({
        status: 'success',
      });
    } catch (error) {
      next(error);
    }
  }
}
