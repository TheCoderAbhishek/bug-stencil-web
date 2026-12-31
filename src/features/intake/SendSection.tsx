import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApiProblem } from '@/shared/api/problem';
import { Alert } from '@/shared/ui/Alert';
import { Button } from '@/shared/ui/Button';
import { Section } from './Section';
import { useCountdown } from './useCountdown';

/** Used when the service gives no waiting time. */
const defaultWaitSeconds = 60;

/** Counts down, but reads the time out only once. */
function WaitAlert({ seconds }: { seconds: number }) {
  const { t } = useTranslation('intake');
  const [first] = useState(seconds);
  return (
    <>
      <Alert tone="warning" title={t('failure.waitTitle', { count: seconds })}>
        {t('failure.waitBody')}
      </Alert>
      <p role="alert" className="sr-only">
        {t('failure.waitTitle', { count: first })}. {t('failure.waitBody')}
      </p>
    </>
  );
}

function FailureAlert({ problem }: { problem: ApiProblem }) {
  const { t } = useTranslation('intake');
  // Someone replaced or disabled the link while the form was open.
  const closed = problem.code === 'link_unavailable';
  return (
    <Alert tone="danger" announce title={t(closed ? 'unavailable.title' : 'failure.title')}>
      {closed
        ? t('unavailable.body')
        : problem.traceId
          ? t('failure.bodyWithTrace', { traceId: problem.traceId })
          : t('failure.body')}
    </Alert>
  );
}

interface SendSectionProps {
  complete: boolean;
  /** Every scoring item is supplied. */
  full: boolean;
  sending: boolean;
  problem: { value: ApiProblem; at: number } | null;
}

export function SendSection({ complete, full, sending, problem }: SendSectionProps) {
  const { t } = useTranslation('intake');
  const limited = problem?.value.code === 'rate_limited';
  const waitingSince = limited ? problem.at : null;
  const secondsLeft = useCountdown(waitingSince, problem?.value.retryAfterSeconds ?? defaultWaitSeconds);

  return (
    <Section number={4} title={t('section.submit')} plate>
      <div className="relative flex flex-col gap-4">
        {problem && !limited && <FailureAlert problem={problem.value} />}
        {secondsLeft > 0 && <WaitAlert key={waitingSince} seconds={secondsLeft} />}
        {!problem && !(complete && full) && (
          <p className="type-body">{t(complete ? 'send.ready' : 'send.needed')}</p>
        )}
        <Button type="submit" kind="gold" icon="send" loading={sending} disabled={secondsLeft > 0}>
          {t(sending ? 'send.sending' : 'send.submit')}
        </Button>
      </div>
    </Section>
  );
}
