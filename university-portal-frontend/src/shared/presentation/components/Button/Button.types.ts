import type { ComponentPropsWithRef } from 'react';

export type ButtonVariant = 'primary' | 'accent' | 'ghost';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  readonly variant?: ButtonVariant;
  /** Disables the button and shows a busy state. */
  readonly loading?: boolean;
}
