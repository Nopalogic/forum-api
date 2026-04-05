import AddThreadUseCase from '../../../../Applications/use_case/AddThreadUseCase.js';
import GetThreadDetailUseCase from '../../../../Applications/use_case/GetThreadDetailUseCase.js';

export default class ThreadsHandler {
  constructor(container) {
    this._container = container;

    this.postThreadHandler = this.postThreadHandler.bind(this);
    this.getThreadByIdHandler = this.getThreadByIdHandler.bind(this);
  }

  async postThreadHandler(req, res, next) {
    try {
      const { id: credentialId } = req.auth.credentials;

      const addThreadUseCase = this._container.getInstance(
        AddThreadUseCase.name,
      );
      const addedThread = await addThreadUseCase.execute(
        req.body,
        credentialId,
      );

      res.status(201).json({
        status: 'success',
        data: { addedThread },
      });
    } catch (error) {
      next(error);
    }
  }

  async getThreadByIdHandler(req, res, next) {
    try {
      const getThreadDetailUseCase = this._container.getInstance(
        GetThreadDetailUseCase.name,
      );
      const thread = await getThreadDetailUseCase.execute(req.params.threadId);

      res.json({
        status: 'success',
        data: { thread },
      });
    } catch (error) {
      next(error);
    }
  }
}
