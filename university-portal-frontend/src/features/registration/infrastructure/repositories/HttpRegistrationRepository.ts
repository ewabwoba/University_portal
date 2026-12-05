import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Registration, RegistrationCategory, RegistrationOption } from '../../domain/entities/Registration';
import type { RegisterRequest, RegistrationFilters, RegistrationRepository } from '../../domain/repositories/RegistrationRepository';
import type { RegistrationsApi } from '../api/registrationsApi';
import { toRegistration, toRegistrationOption } from '../mappers/registrationMapper';

export class HttpRegistrationRepository implements RegistrationRepository {
  constructor(private readonly api: RegistrationsApi) {}

  async listMine(): Promise<readonly Registration[]> {
    return (await this.api.listMine()).map(toRegistration);
  }
  async listOptions(category: RegistrationCategory): Promise<readonly RegistrationOption[]> {
    return (await this.api.listOptions(category)).map(toRegistrationOption);
  }
  async register(request: RegisterRequest): Promise<Registration> {
    return toRegistration(await this.api.register(request));
  }
  async list(filters: RegistrationFilters): Promise<Paginated<Registration>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toRegistration) };
  }
}
