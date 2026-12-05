import { z } from 'zod';
import { validateFeeStructure } from '../../domain/value-objects/feeStructureRules';
import { feeStructureContent } from '../content/feeStructureContent';

const { issue, itemsRequired } = feeStructureContent.validation;

/** "items.2.amount" -> ["items", 2, "amount"] so react-hook-form attaches the error to the right row. */
const toPath = (key: string): (string | number)[] => key.split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part));

/** Rules live in the domain; this schema only turns issue codes into messages on the right field. */
export const feeStructureFormSchema = z
  .object({
    programmeId: z.string(),
    semesterId: z.string(),
    category: z.string(),
    campusId: z.string(),
    items: z.array(z.object({ name: z.string(), amount: z.string() })),
  })
  .superRefine((values, ctx) => {
    for (const [key, code] of Object.entries(validateFeeStructure(values).issues)) {
      ctx.addIssue({ code: 'custom', path: toPath(key), message: key === 'items' ? itemsRequired : issue[code] });
    }
  });

export type FeeStructureFormValues = z.infer<typeof feeStructureFormSchema>;
