/** Text shared by reusable components and pages. Feature-specific text lives in the feature. */
export const commonContent = {
  pagination: {
    previous: 'Previous',
    next: 'Next',
    summary: (page: number, totalPages: number, total: number): string =>
      `Page ${page} of ${totalPages}, ${total} records`,
  },
  table: { loading: 'Loading records…', empty: 'No records match your filters.' },
  modal: { close: 'Close' },
  status: { active: 'Active', inactive: 'Inactive' },
  actions: { cancel: 'Cancel', save: 'Save changes', saving: 'Saving…', confirm: 'Confirm', working: 'Working…' },
  filters: { all: 'All', active: 'Active only', inactive: 'Inactive only' },
  errors: {
    forbidden: 'You do not have permission to do this.',
    notFound: 'That record no longer exists.',
    conflict: 'This conflicts with an existing record.',
    rateLimited: 'Too many requests. Wait a moment and try again.',
    network: 'Cannot reach the server. Check your connection and try again.',
    validation: 'Some fields are invalid. Check the form and try again.',
    generic: 'Something went wrong. Try again.',
  },
} as const;
