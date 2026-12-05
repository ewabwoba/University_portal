import type { PaymentChannel, PaymentStatus } from '../../domain/entities/Payment';
import { REFERENCE_MAX_LENGTH, REFERENCE_MIN_LENGTH, type AllocationIssueCode, type AllocationTotalIssue, type PaymentIssueCode } from '../../domain/value-objects/paymentRules';

export const paymentContent = {
  title: 'Payments',
  description: 'Payments received through M-Pesa, bank and manual verification. Only confirmed payments credit a student account.',
  record: 'Record payment',
  filters: { search: 'Search by reference, registration number or name', channel: 'Channel', status: 'Status', all: 'All' },
  columns: { reference: 'Reference', student: 'Student', channel: 'Channel', status: 'Status', amount: 'Amount', unallocated: 'Unallocated', received: 'Received', receipt: 'Receipt', actions: 'Actions' },
  noReceipt: 'None yet',
  allocate: 'Allocate',
  empty: 'No payments match these filters.',
  statuses: { PENDING: 'Awaiting confirmation', CONFIRMED: 'Confirmed', FAILED: 'Failed', REVERSED: 'Reversed' } satisfies Record<PaymentStatus, string>,
  channels: { MPESA: 'M-Pesa', BANK: 'Bank', MANUAL: 'Manual' } satisfies Record<PaymentChannel, string>,
  form: {
    title: 'Record verified payment',
    notice: 'Record a payment only after you have verified it against the M-Pesa statement, bank evidence or receipt. The account is credited immediately.',
    registrationNumber: 'Student registration number',
    amount: 'Amount received',
    channel: 'Channel',
    channelPlaceholder: 'Select a channel',
    reference: 'Transaction reference',
    referenceHint: 'The M-Pesa code or bank slip number. Each reference can be recorded once.',
    receivedOn: 'Date received',
    submit: 'Record payment',
    submitting: 'Recording…',
  },
  allocateModal: {
    title: (reference: string): string => `Allocate ${reference}`,
    available: 'Available to allocate',
    allocating: 'Allocating now',
    remaining: 'Remaining',
    invoice: (number: string, semester: string): string => `${number}, ${semester}`,
    balance: (formatted: string): string => `Balance ${formatted}`,
    amountLabel: (number: string): string => `Amount for ${number}`,
    fillMax: 'Fill',
    loading: 'Loading invoices…',
    none: 'This student has no open invoices to allocate to. The money stays as an unallocated credit.',
    submit: 'Allocate',
    submitting: 'Allocating…',
  },
  validation: {
    issue: { required: 'This field is required.', invalid: 'Enter a valid value.', future: 'The date cannot be in the future.', too_long: `Keep the reference under ${REFERENCE_MAX_LENGTH} characters.` } satisfies Record<PaymentIssueCode, string>,
    amountInvalid: 'Enter a positive amount, for example 25000 or 25000.50.',
    referenceInvalid: `The reference must be at least ${REFERENCE_MIN_LENGTH} characters.`,
    allocation: { invalid: 'Enter a positive amount.', exceeds_balance: 'This is more than the invoice balance.' } satisfies Record<AllocationIssueCode, string>,
    allocationTotal: { nothing: 'Enter an amount for at least one invoice.', over_unallocated: 'The total is more than the payment has available.' } satisfies Record<AllocationTotalIssue, string>,
    notAllocatable: 'This payment has nothing left to allocate. Refresh the list.',
    duplicateReference: 'A payment with this reference has already been recorded.',
  },
} as const;

/** Message for a recording-form issue; amount and reference "invalid" have more specific wording. */
export function paymentIssueMessage(field: string, code: string): string {
  if (field === 'amount' && code === 'invalid') return paymentContent.validation.amountInvalid;
  if (field === 'reference' && code === 'invalid') return paymentContent.validation.referenceInvalid;
  return (paymentContent.validation.issue as Readonly<Record<string, string>>)[code] ?? code;
}
