import { ITEM_NAME_MAX_LENGTH, type FeeIssueCode } from '../../domain/value-objects/feeStructureRules';

export const feeStructureContent = {
  title: 'Fee structures',
  description: 'What each group of students is charged per semester. Invoices are generated from these structures.',
  add: 'New fee structure',
  filters: { semester: 'Semester', category: 'Student category', all: 'All semesters', allCategories: 'All categories' },
  columns: { programme: 'Programme', semester: 'Semester', category: 'Category', campus: 'Campus', items: 'Fee items', total: 'Total' },
  allCampuses: 'All campuses',
  empty: 'No fee structures yet.',
  form: {
    title: 'New fee structure',
    programme: 'Programme',
    semester: 'Semester',
    category: 'Student category',
    categoryPlaceholder: 'Select a category',
    campus: 'Campus',
    itemsHeading: 'Fee items',
    itemName: 'Item',
    itemAmount: 'Amount',
    itemNameHint: 'For example Tuition, Registration, Examination.',
    addItem: 'Add item',
    removeItem: (n: number): string => `Remove item ${n}`,
    total: 'Total',
    submit: 'Create fee structure',
    submitting: 'Creating…',
  },
  validation: {
    issue: {
      required: 'This field is required.',
      invalid: 'Enter a positive amount, for example 25000 or 25000.50.',
      duplicate: 'Each fee item can appear only once.',
      too_long: `Keep the name under ${ITEM_NAME_MAX_LENGTH} characters.`,
    } satisfies Record<FeeIssueCode, string>,
    itemsRequired: 'Add at least one fee item.',
  },
} as const;
