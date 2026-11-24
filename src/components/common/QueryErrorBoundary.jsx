'use client';

import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import QueryError from './QueryError';

/**
 * Error boundary for Suspense queries (topic 6).
 *
 * `useSuspenseQuery` doesn't return an `error` field - a failed fetch is
 * THROWN, to the nearest error boundary, the same way a pending fetch
 * suspends to the nearest <Suspense>. That moves loading and error handling
 * out of the component and into the tree around it.
 *
 * The catch: once a query has failed, React Query remembers the error.
 * Re-rendering the boundary's children would just re-throw it. Wrapping in
 * QueryErrorResetBoundary and passing its `reset` to the ErrorBoundary's
 * `onReset` clears the failed queries' error state, so "Try again" really
 * refetches instead of instantly failing again.
 * @param {{ children: React.ReactNode, title?: string }} props
 */
export default function QueryErrorBoundary({ children, title }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallbackRender={({ error, resetErrorBoundary }) => (
            <QueryError error={error} title={title} onRetry={resetErrorBoundary} />
          )}
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
