import { StatusBadge, type StatusBadgeProps } from '@/shared/presentation/components/StatusBadge';
import type { RegistrationCategory } from '../../../domain/entities/Registration';
import { registrationContent } from '../../content/registrationContent';

export interface RegistrationCategoryBadgeProps {
  readonly category: RegistrationCategory;
}

const TONE: Readonly<Record<RegistrationCategory, StatusBadgeProps['tone']>> = {
  NORMAL: 'neutral',
  SUPPLEMENTARY: 'warning',
  RETAKE: 'danger',
};

/** Labels a registration or exam entry so normal, supplementary and retake are never confused (BR-06, BR-09). */
export function RegistrationCategoryBadge({ category }: RegistrationCategoryBadgeProps) {
  return <StatusBadge tone={TONE[category]} label={registrationContent.categories[category]} />;
}
