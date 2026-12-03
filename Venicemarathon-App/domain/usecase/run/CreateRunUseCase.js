export default class CreateRun {
  constructor(runRepository) {
    this.runRepository = runRepository;
  }

  async execute(params) {
    return this.runRepository.create(params);
  }
}
