import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { frequencies, severities } from '@/shared/lib/reportLabels';
import { useFormat } from '@/shared/i18n/useFormat';
import { useIsDesktop } from '@/shared/lib/useMediaQuery';
import { Alert } from '@/shared/ui/Alert';
import { Choice, ChoiceGroup, SeverityChoice } from '@/shared/ui/Choice';
import { TextArea, TextField } from '@/shared/ui/Field';
import { DeviceField } from './DeviceField';
import { controlId, type FieldError, type FieldKey } from './draft';
import { ProgressSummary, ScoreAnnouncer } from './Progress';
import { ScreenshotField, screenshotInputId } from './ScreenshotField';
import { Section } from './Section';
import { SendSection } from './SendSection';
import { StepsField } from './StepsField';
import type { ReportDraft } from './useReportDraft';

export function ReportForm({ report }: { report: ReportDraft }) {
  const { t } = useTranslation(['intake', 'common']);
  const format = useFormat();
  const desktop = useIsDesktop();
  const { draft, update, score, errors, complete, problem, sending } = report;
  const summary = useRef<HTMLDivElement>(null);
  const [failedTries, setFailedTries] = useState(0);
  const [failedAt, setFailedAt] = useState(0);

  // The list of errors appears with the render after a failed try.
  useEffect(() => {
    if (failedTries > 0) summary.current?.focus();
  }, [failedTries]);

  const messageOf = ({ code, max, length }: FieldError) =>
    code === 'tooLong'
      ? t('error.tooLong', { max: format.number(max ?? 0), length: format.number(length ?? 0) })
      : t(`error.${code}`);

  const errorOf = (key: FieldKey) => {
    const error = errors.find((item) => item.key === key);
    return error && messageOf(error);
  };

  function labelOf(key: FieldKey): string {
    if (key.startsWith('step-')) {
      const index = draft.steps.findIndex((step) => `step-${step.id}` === key);
      return t('field.step', { number: index + 1 });
    }
    const names: Record<string, string> = {
      title: t('field.title'),
      description: t('field.description'),
      pageUrl: t('field.pageUrl'),
      steps: t('field.steps'),
      actual: t('field.actual'),
      expected: t('field.expected'),
      browser: t('device.browser'),
      platform: t('device.platform'),
      width: t('device.width'),
      height: t('device.height'),
    };
    return names[key] ?? key;
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (sending) return;
    const result = await report.send();
    if (result === 'invalid') setFailedTries((count) => count + 1);
    if (result === 'failed') setFailedAt(Date.now());
    if (result === 'screenshot') document.getElementById(screenshotInputId)?.focus();
  }

  const privacy = <Alert>{t('privacy')}</Alert>;
  const text = (key: 'title' | 'description' | 'pageUrl' | 'actual' | 'expected') => ({
    id: controlId(key, draft),
    label: t(`field.${key}`),
    placeholder: t(`field.${key}Placeholder`),
    hint: t(`field.${key}Hint`),
    value: draft[key],
    error: errorOf(key),
    onChange: (event: { target: { value: string } }) => update({ [key]: event.target.value }),
  });

  return (
    <div className="flex items-start gap-8">
      <form
        noValidate
        aria-label={t('title')}
        onSubmit={(event) => void submit(event)}
        className="flex min-w-0 flex-1 flex-col gap-3 tablet:gap-5"
      >
        {errors.length > 0 && (
          <Alert ref={summary} tone="danger" title={t('error.summary', { count: errors.length })}>
            <ul className="list-disc ps-4">
              {errors.map((error) => (
                <li key={error.key}>
                  <a
                    href={`#${controlId(error.key, draft)}`}
                    className="inline-flex min-h-6 items-center underline"
                    onClick={(event) => {
                      event.preventDefault();
                      document.getElementById(controlId(error.key, draft))?.focus();
                    }}
                  >
                    {labelOf(error.key)}
                  </a>
                </li>
              ))}
            </ul>
          </Alert>
        )}
        {!desktop && privacy}

        <Section number={1} title={t('section.describe')}>
          <TextField {...text('title')} required autoComplete="off" />
          <TextArea {...text('description')} required />
          <TextField {...text('pageUrl')} optional inputMode="url" autoCapitalize="none" autoComplete="off" />
          <ChoiceGroup
            label={t('field.severity')}
            hint={t(`severityHelp.${draft.severity}`)}
            className="grid grid-cols-2 gap-2 tablet:grid-cols-4"
          >
            {severities.map((severity) => (
              <SeverityChoice
                key={severity}
                name="severity"
                severity={severity}
                label={t(`common:severity.${severity}`)}
                checked={draft.severity === severity}
                onChange={() => update({ severity })}
              />
            ))}
          </ChoiceGroup>
        </Section>

        {desktop && privacy}

        <Section number={2} title={t('section.reproduce')}>
          <StepsField steps={draft.steps} onChange={(steps) => update({ steps })} errorOf={errorOf} />
          <div className="grid gap-5 tablet:grid-cols-2 tablet:gap-4">
            <TextArea {...text('actual')} required />
            <TextArea {...text('expected')} optional />
          </div>
          <ChoiceGroup label={t('field.frequency')} className="grid grid-cols-2 gap-2 tablet:grid-cols-4">
            {frequencies.map((frequency) => (
              <Choice
                key={frequency}
                name="frequency"
                label={t(`common:frequency.${frequency}`)}
                checked={draft.frequency === frequency}
                onChange={() => update({ frequency })}
              />
            ))}
          </ChoiceGroup>
        </Section>

        <Section number={3} title={t('section.evidence')}>
          <ScreenshotField
            screenshot={draft.screenshot}
            problem={report.screenshotProblem}
            onChange={report.setScreenshot}
          />
          <DeviceField device={draft.device} onChange={(device) => update({ device })} errorOf={errorOf} />
        </Section>

        <SendSection
          complete={complete}
          full={score.points === 100}
          sending={sending}
          problem={problem && { value: problem, at: failedAt }}
        />
      </form>

      {desktop && (
        <aside className="sticky top-6 w-[344px] shrink-0">
          <ProgressSummary score={score} />
        </aside>
      )}
      <ScoreAnnouncer score={score} />
    </div>
  );
}
