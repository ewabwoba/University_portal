import type { ClearanceResult } from '../../domain/entities/ClearanceResult';
import type { ClearanceQuery, ClearanceRepository } from '../../domain/repositories/ClearanceRepository';
import type { ClearanceApi } from '../api/clearanceApi';
import { toClearanceResult } from '../mappers/clearanceMapper';

export class HttpClearanceRepository implements ClearanceRepository {
  constructor(private readonly api: ClearanceApi) {}

  async lookup(query: ClearanceQuery): Promise<ClearanceResult> {
    return toClearanceResult(await this.api.lookup(query));
  }
}
