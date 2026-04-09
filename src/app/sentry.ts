import * as Sentry from '@sentry/react-native';
import type { ComponentType } from 'react';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

export function initSentry(): void {
  if (!dsn) return;
  Sentry.init({
    dsn,
    tracesSampleRate: 0.2,
    enableAutoSessionTracking: true,
  });
}

export function wrapWithSentry<P extends object>(Component: ComponentType<P>): ComponentType<P> {
  if (!dsn) return Component;
  return Sentry.wrap(Component as ComponentType<Record<string, unknown>>) as ComponentType<P>;
}
