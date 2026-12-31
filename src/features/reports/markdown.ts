import type { ReportDetailDto, ReportStatus } from '@/shared/api/contract';

const missing = 'Not supplied';
const statusNames: Record<ReportStatus, string> = {
  Open: 'Open',
  InProgress: 'In Progress',
  Resolved: 'Resolved',
  Closed: 'Closed',
};

/** Characters that format text anywhere in a line. */
const escapeInline = (text: string) => text.replace(/[\\`*_[\]<>|~]/g, '\\$&').replace(/&(?=#?\w+;)/g, '\\&');

/** Characters that only count at the start of a line: headings, lists and rules. */
const escapeLineStart = (line: string) =>
  line.replace(/^([#+\-=])/, '\\$1').replace(/^(\d{1,9})([.)])/, '$1\\$2');

/** User text on one line, so it cannot start a new block. */
const single = (text: string | null) =>
  text?.trim() ? escapeInline(text.trim().replace(/\s+/g, ' ')) : missing;

/** User text that keeps its line breaks. Indentation goes, because four spaces would start a code block. */
const block = (text: string | null) =>
  text?.trim()
    ? text
        .trim()
        .split(/\r\n|\r|\n/)
        .map((line) => escapeLineStart(escapeInline(line.trim())))
        .join('\n')
    : missing;

function environmentText({
  browser,
  platform,
  width,
  height,
  confirmed,
}: ReportDetailDto['environment']): string {
  const screen = width !== null && height !== null ? `${width} × ${height}` : null;
  if (!browser && !platform && !screen) return missing;
  const parts = [single(browser), single(platform), screen ?? missing].join(', ');
  return `${parts} (${confirmed ? 'confirmed' : 'not confirmed'})`;
}

/**
 * The report as Markdown for an issue tracker. Always in English. The link opens the private report page: the text
 * never holds the reporting link or an image address.
 */
export function toMarkdown(report: ReportDetailDto, origin: string): string {
  return [
    `# ${report.reference} ${single(report.title)}`,
    '',
    `- Project: ${single(report.projectName)}`,
    `- Severity: ${report.severity}`,
    `- Status: ${statusNames[report.status]}`,
    `- Page: ${single(report.pageUrl)}`,
    '',
    '## Description',
    block(report.description),
    '',
    '## Steps',
    ...(report.steps.length > 0
      ? report.steps.map((step, index) => `${index + 1}. ${single(step)}`)
      : [missing]),
    '',
    '## Expected',
    block(report.expected),
    '',
    '## Actual',
    block(report.actual),
    '',
    `- Frequency: ${report.frequency}`,
    `- Environment: ${environmentText(report.environment)}`,
    `- Score: ${report.score} / 100`,
    `- Report: ${origin}/app/reports/${report.id}`,
    '',
  ].join('\n');
}
