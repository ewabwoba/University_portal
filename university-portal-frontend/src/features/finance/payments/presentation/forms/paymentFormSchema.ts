import { z } from 'zod';
import { toLocalIsoDate } from '@/shared/domain/value-objects/calendarDate';
import { validatePayment } from '../../domain/value-objects/paymentRules';
import { paymentIssueMessage } from '../content/paymentContent';

/** Rules live in the domain; this schema only turns issue codes into messages on the right field. */
export const paymentFormSchema = z
  .object({ registrationNumber: z.string(), amount: z.string(), channel: z.string(), reference: z.string(), receivedOn: z.string() })
  .superRefine((values, ctx) => {
    for (const [field, code] of Object.entries(validatePayment(values, toLocalIsoDate(new Date())).issues)) {
      ctx.addIssue({ code: 'custom', path: [field], message: paymentIssueMessage(field, code) });
    }
  });

export type PaymentFormValues = z.infer<typeof paymentFormSchema>;
