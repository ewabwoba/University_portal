import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Student, StudentStatus } from '../../domain/entities/Student';
import type { NewStudent, StudentContact, StudentFilters, StudentRepository } from '../../domain/repositories/StudentRepository';
import type { StudentsApi } from '../api/studentsApi';
import { toStudent } from '../mappers/studentMapper';

export class HttpStudentRepository implements StudentRepository {
  constructor(private readonly api: StudentsApi) {}

  async list(filters: StudentFilters): Promise<Paginated<Student>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toStudent) };
  }
  async admit(input: NewStudent): Promise<Student> {
    return toStudent(await this.api.admit(input));
  }
  async updateContact(id: string, contact: StudentContact): Promise<Student> {
    return toStudent(await this.api.updateContact(id, contact));
  }
  async changeStatus(id: string, status: StudentStatus, reason: string): Promise<Student> {
    return toStudent(await this.api.changeStatus(id, status, reason));
  }
}
