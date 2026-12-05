import type { ComponentPropsWithRef } from 'react';

export interface InputProps extends ComponentPropsWithRef<'input'> {
  readonly label: string;
  /** Validation message; also marks the field invalid for assistive tech. */
  readonly error?: string | undefined;
}
