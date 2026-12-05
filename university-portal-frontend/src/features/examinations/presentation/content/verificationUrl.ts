import { ROUTES } from '@/shared/presentation/routes';

/** Public address where anyone can verify a card, for printing and sharing. */
export const verificationUrl = (reference: string): string =>
  `${window.location.origin}${ROUTES.verifyCard}/${encodeURIComponent(reference)}`;
