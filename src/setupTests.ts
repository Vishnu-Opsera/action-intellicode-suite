import '@testing-library/jest-dom';

// Mock environment variables for tests
process.env.NODE_ENV = 'test';

// Mock fetch for API calls in tests
(global as any).fetch = () => Promise.resolve({
  ok: true,
  json: () => Promise.resolve({})
});