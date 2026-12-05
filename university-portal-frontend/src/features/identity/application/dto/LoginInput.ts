export interface LoginInput {
  readonly email: string;
  readonly password: string;
  /** Keep the session after the browser closes. */
  readonly remember: boolean;
}
