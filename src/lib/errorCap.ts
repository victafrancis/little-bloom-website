import type { ErrorEvent } from '@sentry/react';

// One broken browser can throw the same error many times a second and use up the Sentry quota.
// The first few reports are enough to raise the issue.
const MAX_SAME_ERROR = 3;
const MAX_ERRORS_PER_PAGE_LOAD = 20;

const getErrorKey = (event: ErrorEvent): string => {
  // The last exception is the one that was thrown; earlier ones are its causes
  const exception = event.exception?.values?.slice(-1)[0];
  return exception ? `${exception.type}: ${exception.value}` : event.message ?? 'unknown';
};

/** Creates a Sentry `beforeSend` that drops repeats of an error, and everything past the page's total. */
export const createErrorCap = () => {
  const countByError = new Map<string, number>();
  let total = 0;

  return (event: ErrorEvent): ErrorEvent | null => {
    const key = getErrorKey(event);
    const count = countByError.get(key) ?? 0;
    if (count >= MAX_SAME_ERROR || total >= MAX_ERRORS_PER_PAGE_LOAD) return null;

    countByError.set(key, count + 1);
    total += 1;
    return event;
  };
};
