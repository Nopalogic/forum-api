export const DELETED_COMMENT_CONTENT = '**komentar telah dihapus**';
export const DELETED_REPLY_CONTENT = '**balasan telah dihapus**';

export default class GetThreadDetailUseCase {
  constructor({ threadRepository }) {
    this._threadRepository = threadRepository;
  }

  async execute(threadId) {
    return this._threadRepository.getThreadById(threadId);
  }
}
