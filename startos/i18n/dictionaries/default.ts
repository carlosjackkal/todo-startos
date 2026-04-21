export const DEFAULT_LANG = "en_US";

const dict = {
  // main.ts
  "Starting My App!": 0,
  Database: 1,
  "Waiting for PostgreSQL to be ready": 2,
  "PostgreSQL is ready": 3,
  "API Server": 4,
  "The API server is ready": 5,
  "The API server is not ready": 6,
  "Web Interface": 7,
  "The web interface is ready": 8,
  "The web interface is not ready": 9,

  // interfaces.ts
  "Web UI": 10,
  "The main web interface": 11,
  "REST API": 12,
  "The TypeScript REST API": 13,
} as const;

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict;
export type LangDict = Record<(typeof dict)[I18nKey], string>;
export default dict;
