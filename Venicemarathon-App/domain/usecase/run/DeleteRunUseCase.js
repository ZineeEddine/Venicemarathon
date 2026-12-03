export default class DeleteRunUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  execute(id) {
    return this.repository.delete(id);
  }
}