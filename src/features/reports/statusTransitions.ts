import type { ReportStatus } from '@/shared/api/contract';

/** Open → In Progress → Resolved → Closed, and back to Open for retesting. The service enforces the same moves. */
export const nextStatuses: Record<ReportStatus, readonly ReportStatus[]> = {
  Open: ['InProgress'],
  InProgress: ['Resolved'],
  Resolved: ['Closed', 'Open'],
  Closed: ['Open'],
};
