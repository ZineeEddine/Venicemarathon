import RunRepository from '../../domain/repository/RunRepository';
import { createRunRequest } from '../dto/request/CreateRunRequest';
import {
  toRunFromResponse,
  toRunDetails,
  toRunList,
} from '../mapper/runMapper';

export default class RunRepositoryImpl extends RunRepository {
  constructor(remoteDataSource) {
    super();
    this.remote = remoteDataSource;
  }

  async create(params) {
    const request = createRunRequest(params);
    const response = await this.remote.create(request);
    return toRunFromResponse(response);
  }

  async list(params = {}) {
    const response = await this.remote.list(params);
    return toRunList(response);
  }

  async getById(id) {
    const response = await this.remote.getById(id);
    return toRunDetails(response);
  }

  async delete(id) {
    await this.remote.delete(id);
  }
}
