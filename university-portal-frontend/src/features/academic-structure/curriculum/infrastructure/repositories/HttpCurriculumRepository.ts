import type { Curriculum } from '../../domain/entities/CurriculumEntry';
import type { CurriculumRepository, EntryChanges, NewEntry } from '../../domain/repositories/CurriculumRepository';
import type { CurriculumApi } from '../api/curriculumApi';
import { toCurriculum } from '../mappers/curriculumMapper';

export class HttpCurriculumRepository implements CurriculumRepository {
  constructor(private readonly api: CurriculumApi) {}

  async view(programmeId: string, version?: number): Promise<Curriculum> {
    return toCurriculum(await this.api.view(programmeId, version));
  }
  async addEntry(programmeId: string, input: NewEntry): Promise<void> {
    await this.api.addEntry(programmeId, input);
  }
  async updateEntry(entryId: string, changes: EntryChanges): Promise<void> {
    await this.api.updateEntry(entryId, changes);
  }
  removeEntry(entryId: string): Promise<void> {
    return this.api.removeEntry(entryId);
  }
  async setPrerequisites(entryId: string, prerequisiteIds: readonly string[]): Promise<void> {
    await this.api.setPrerequisites(entryId, prerequisiteIds);
  }
}
