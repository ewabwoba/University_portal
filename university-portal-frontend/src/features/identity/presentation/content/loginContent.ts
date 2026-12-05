/** All user-facing text for the login screen. Swap here to localise or reword. */
export const loginContent = {
  heroHeadline: 'Your academic record, in one place.',
  heroSubline: 'Sign in to continue to the university portal.',
  title: 'Welcome back',
  subtitle: 'Sign in with your university email.',
  emailLabel: 'Email',
  passwordLabel: 'Password',
  rememberLabel: 'Remember me',
  submit: 'Sign in',
  submitting: 'Signing in…',
  validation: {
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
  },
  errors: {
    invalidCredentials: 'Email or password is incorrect.',
    rateLimited: 'Too many sign-in attempts. Try again in a moment.',
    network: 'Cannot reach the server. Check your connection and try again.',
    generic: 'Sign-in failed. Try again.',
  },
} as const;
