import { environment } from '../../infrastructure/config/environment';
import type { MinorUnits } from '../../domain/value-objects/money';

const formatter = new Intl.NumberFormat(environment.locale, { style: 'currency', currency: environment.currencyCode });

/** Integer minor units -> localized currency text using the configured currency (never hard-coded). */
export const formatMoney = (amount: MinorUnits): string => formatter.format(amount / 100);
