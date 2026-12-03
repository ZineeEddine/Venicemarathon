import { createUser } from '../../domain/model/User';
import { toDate } from './dateMapper';

export const toUser = (dto) =>
  createUser({
    id: dto.id,
    email: dto.email,
    displayName: dto.displayName,
    lastLoginAt: toDate(dto.lastLoginAt),
    createdAt: toDate(dto.createdAt),
  });
