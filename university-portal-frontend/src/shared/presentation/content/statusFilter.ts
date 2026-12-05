import { commonContent } from './commonContent';

export type StatusFilter = 'all' | 'active' | 'inactive';

export const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: commonContent.filters.all },
  { value: 'active', label: commonContent.filters.active },
  { value: 'inactive', label: commonContent.filters.inactive },
] as const;

/** Maps the UI filter to the backend `isActive` query value (undefined = no filter). */
export const isActiveFor = (filter: StatusFilter): boolean | undefined =>
  filter === 'all' ? undefined : filter === 'active';
