export const clearanceContent = {
  title: 'Fee clearance',
  description: 'Check whether a student has met the fee-clearance rule for a semester. The decision follows the active fee clearance policy.',
  form: { registrationNumber: 'Student registration number', semester: 'Semester', submit: 'Check clearance', checking: 'Checking…' },
  result: {
    cleared: 'Cleared',
    notCleared: 'Not cleared',
    clearedNote: 'This student may register for units.',
    notClearedNote: 'This student cannot complete unit registration until the rule is met.',
    billed: 'Billed',
    paid: 'Paid',
    percent: (n: number): string => `${n}% paid`,
    rule: 'Rule applied',
    decided: 'Decision recorded',
  },
  notFound: 'No clearance record was found for that student and semester.',
  required: 'This field is required.',
} as const;
