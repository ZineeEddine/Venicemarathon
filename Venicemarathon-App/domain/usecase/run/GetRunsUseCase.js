export default class GetRunsUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  execute(params = {}) {
    return this.repository.list(params);
  }
}