import type { CurrentUser } from '../../domain/entities/CurrentUser';
import type { MeResponseDto } from '../api/authApi';

export const toCurrentUser = (dto: MeResponseDto): CurrentUser => ({
  id: dto.id,
  email: dto.email,
  roles: dto.roles,
  permissions: new Set(dto.permissions),
});
