import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { http } from '@/shared/api/client';
import type { ReceiptDto } from '@/shared/api/contract';
import { toProblem, type ApiProblem } from '@/shared/api/problem';
import type { Score } from '@/shared/lib/score';
import {
  emptyDraft,
  fromServiceFields,
  scoreDraft,
  toSubmission,
  validateDraft,
  type Draft,
  type FieldError,
  type FieldKey,
} from './draft';
import { fromServiceCode, type ScreenshotProblem } from './screenshot';

export interface Receipt extends ReceiptDto {
  earned: Score['earned'];
}

export type SendResult = 'sent' | 'invalid' | 'screenshot' | 'failed';

/**
 * The report being written. It stays in memory: nothing is saved in the browser, and a failed request keeps every
 * answer. The same submission ID goes with every retry of an unchanged report, so the service never stores it twice.
 */
export function useReportDraft(token: string) {
  const [draft, setDraft] = useState(emptyDraft);
  const [changed, setChanged] = useState(false);
  /** Fields that failed at the last try. A field leaves the list when its answer becomes valid. */
  const [flagged, setFlagged] = useState<ReadonlySet<FieldKey>>(new Set());
  const [refused, setRefused] = useState<ReadonlySet<FieldKey>>(new Set());
  const [screenshotProblem, setScreenshotProblem] = useState<ScreenshotProblem | null>(null);
  const [problem, setProblem] = useState<ApiProblem | null>(null);
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const submissionId = useRef<string | null>(null);
  const previewUrl = useRef<string | null>(null);

  const score = useMemo(() => scoreDraft(draft), [draft]);
  const invalid = useMemo(() => validateDraft(draft), [draft]);
  const errors = useMemo<FieldError[]>(() => {
    const own = invalid.filter((error) => flagged.has(error.key));
    const service = [...refused]
      .filter((key) => !own.some((error) => error.key === key))
      .map((key): FieldError => ({ key, code: 'other' }));
    return [...own, ...service];
  }, [invalid, flagged, refused]);

  const update = useCallback((change: Partial<Draft> | ((current: Draft) => Partial<Draft>)) => {
    submissionId.current = null;
    setChanged(true);
    setRefused(new Set());
    setDraft((current) => ({ ...current, ...(typeof change === 'function' ? change(current) : change) }));
  }, []);

  const setScreenshot = useCallback(
    (screenshot: Draft['screenshot'], rejection: ScreenshotProblem | null = null) => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = screenshot?.previewUrl ?? null;
      setScreenshotProblem(rejection);
      update({ screenshot });
    },
    [update],
  );

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  // Asks before a started report is lost.
  const unsaved = changed && !receipt;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  async function send(): Promise<SendResult> {
    setProblem(null);
    setRefused(new Set());
    setFlagged(new Set(invalid.map((error) => error.key)));
    if (invalid.length > 0) return 'invalid';

    submissionId.current ??= crypto.randomUUID();
    const body = new FormData();
    body.append('report', JSON.stringify(toSubmission(draft, submissionId.current)));
    if (draft.screenshot) body.append('screenshot', draft.screenshot.file);

    setSending(true);
    try {
      const { data } = await http.post<ReceiptDto>(`/intake/${encodeURIComponent(token)}`, body);
      setReceipt({ ...data, earned: score.earned });
      return 'sent';
    } catch (error) {
      const failure = toProblem(error);
      const rejection = draft.screenshot ? fromServiceCode(failure.code) : null;
      if (rejection) {
        setScreenshot(null, rejection);
        return 'screenshot';
      }
      const fields = fromServiceFields(failure.fieldCodes, draft);
      if (failure.code === 'validation_failed' && fields.length > 0) {
        setRefused(new Set(fields));
        return 'invalid';
      }
      setProblem(failure);
      return 'failed';
    } finally {
      setSending(false);
    }
  }

  function startAgain() {
    submissionId.current = null;
    setScreenshot(null);
    setDraft(emptyDraft());
    setChanged(false);
    setFlagged(new Set());
    setReceipt(null);
  }

  return {
    draft,
    update,
    score,
    errors,
    /** False while a required answer is missing. */
    complete: invalid.length === 0,
    screenshotProblem,
    setScreenshot,
    problem,
    sending,
    send,
    receipt,
    startAgain,
  };
}

export type ReportDraft = ReturnType<typeof useReportDraft>;
