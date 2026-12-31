import type { Frequency, ReportStatus, Severity } from '@/shared/api/contract';

export const severities = ['Low', 'Medium', 'High', 'Critical'] as const satisfies Severity[];
export const statuses = ['Open', 'InProgress', 'Resolved', 'Closed'] as const satisfies ReportStatus[];
export const frequencies = ['Always', 'Sometimes', 'Once', 'Unknown'] as const satisfies Frequency[];
