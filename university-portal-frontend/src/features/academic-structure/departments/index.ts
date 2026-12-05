/** Public API of the departments sub-feature. */
export { DepartmentListPage } from './presentation/pages/DepartmentListPage';
export type { Department } from './domain/entities/Department';
export { DepartmentPicker } from './presentation/components/DepartmentPicker';
export { useDepartmentLookup, useDepartmentNames } from './presentation/hooks/useDepartments';
