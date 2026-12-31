// Written by scripts/contracts.mjs from contracts/openapi.json. Do not edit.

export interface AccountDto {
  id: string;
  email: string;
}

export interface ChangeStatusRequest {
  status: 'Open' | 'InProgress' | 'Resolved' | 'Closed';
  version: string;
}

export interface CredentialsRequest {
  email: string;
  password: string;
}

export interface EnvironmentDto {
  browser: string | null;
  platform: string | null;
  width: number | null;
  height: number | null;
  confirmed: boolean;
}

export type Frequency = 'Unknown' | 'Once' | 'Sometimes' | 'Always';

export interface IntakeDto {
  projectName: string;
}

export interface LinkResponse {
  url: string;
}

export interface ProblemDetails {
  status: number;
  title: string;
  code: string;
  traceId: string;
  errors?: Record<string, string[]>;
  errorCodes?: Record<string, string[]>;
  currentStatus?: string;
  currentVersion?: string;
}

export interface ProjectDto {
  id: string;
  name: string;
  linkEnabled: boolean;
  createdUtc: string;
}

export interface ProjectNameRequest {
  name: string;
}

export interface ReceiptDto {
  reference: string;
  score: number;
}

export interface ReportDetailDto {
  id: string;
  reference: string;
  projectId: string;
  projectName: string;
  title: string;
  description: string;
  pageUrl: string | null;
  severity: Severity;
  frequency: Frequency;
  steps: string[];
  expected: string | null;
  actual: string;
  environment: EnvironmentDto;
  status: ReportStatus;
  score: number;
  hasScreenshot: boolean;
  createdUtc: string;
  updatedUtc: string;
  version: string;
}

export interface ReportListItemDto {
  id: string;
  reference: string;
  projectId: string;
  projectName: string;
  title: string;
  severity: Severity;
  status: ReportStatus;
  score: number;
  createdUtc: string;
}

export interface ReportPageDto {
  items: ReportListItemDto[];
  total: number;
  page: number;
  pageSize: number;
  counts: StatusCountsDto;
}

export type ReportStatus = 'Open' | 'InProgress' | 'Resolved' | 'Closed';

export interface SessionResponse {
  user: null | AccountDto;
  csrfToken: string;
}

export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface StatusCountsDto {
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}
