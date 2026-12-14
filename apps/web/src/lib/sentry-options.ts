// Shared by browser and server Sentry setup.
// Checkout and account requests carry names, phones, addresses and emails:
// none of that, nor cookies, headers or bodies, may be sent to Sentry.
export const SENTRY_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
} as const;

export const SENTRY_TRACES_SAMPLE_RATE = 0.05;
