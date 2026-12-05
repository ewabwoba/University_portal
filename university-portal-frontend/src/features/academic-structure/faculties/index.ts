/** Public API of the faculties sub-feature. */
export { FacultyListPage } from './presentation/pages/FacultyListPage';
export type { Faculty } from './domain/entities/Faculty';
export { FacultyPicker } from './presentation/components/FacultyPicker';
export { useFacultyLookup, useFacultyNames } from './presentation/hooks/useFaculties';
