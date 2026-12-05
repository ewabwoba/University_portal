import { environment } from '../../shared/infrastructure/config/environment';

/** App-level settings derived from the environment, plus shared UI text for the app shell. */
export const appConfig = {
  appName: environment.appName,
  content: {
    loadingSession: 'Checking your session…',
    forbidden: 'You do not have permission to view this page.',
    signOut: 'Sign out',
  },
} as const;
