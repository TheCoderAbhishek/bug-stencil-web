import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IntakePage } from '@/features/intake/IntakePage';
import { ToastProvider } from '@/shared/ui/ToastProvider';
import { fakeApi, problem, session, type Answer, type Call } from './fakeApi';

const token = 'synthetic-token';
let answers: (Answer | 'network')[];
let calls: Call[];

beforeEach(() => {
  answers = [];
  calls = fakeApi(({ method, url }) => {
    if (url === '/session') return session();
    if (method === 'GET') return { status: 200, body: { projectName: 'Acme Store' } };
    return answers.shift() ?? { status: 201, body: { reference: 'RK-1042', score: 55 } };
  });
});

const posts = () => calls.filter((call) => call.method === 'POST');
const sent = (index: number) =>
  JSON.parse(String((posts()[index]?.data as FormData).get('report'))) as {
    submissionId: string;
    steps: string[];
    title: string;
  };
const send = () => screen.getByRole('button', { name: 'Send report' });

async function open() {
  render(
    <ToastProvider>
      <IntakePage token={token} />
    </ToastProvider>,
  );
  await screen.findByRole('heading', { name: 'Report a problem' });
  return userEvent.setup();
}

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Title'), 'Pay button freezes');
  await user.type(screen.getByLabelText('Description'), 'Cart stays open.');
  await user.type(screen.getByLabelText('Step 1'), 'Open cart');
  await user.type(screen.getByLabelText('What happened?'), 'Button freezes.');
}

describe('report form', () => {
  it('shows the four missing answers, moves the focus to them, and clears each one when it is fixed', async () => {
    const user = await open();
    await user.click(send());
    const summary = screen
      .getByText('Fix 4 things, then send again')
      .closest('[tabindex="-1"]') as HTMLElement;
    expect(summary).toHaveFocus();
    expect(posts()).toHaveLength(0);

    await user.click(within(summary).getByRole('link', { name: 'Title' }));
    expect(screen.getByLabelText('Title')).toHaveFocus();
    expect(screen.getByLabelText('Title')).toBeInvalid();
    await user.type(screen.getByLabelText('Title'), 'Pay button freezes');
    expect(screen.getByLabelText('Title')).toBeValid();
    expect(screen.getByText('Fix 3 things, then send again')).toBeInTheDocument();
  });

  it('sends the required answers and shows the receipt', async () => {
    const user = await open();
    await fillRequired(user);
    expect(screen.getByText(/You can send this now/)).toBeInTheDocument();
    await user.click(send());
    expect(await screen.findByRole('heading', { name: 'Report RK-1042 received.' })).toHaveFocus();
    expect(sent(0)).toMatchObject({ title: 'Pay button freezes', steps: ['Open cart'] });
    expect(posts()[0]?.url).toBe(`/intake/${token}`);

    await user.click(screen.getByRole('button', { name: 'Report another problem' }));
    expect(screen.getByLabelText('Title')).toHaveValue('');
  });

  it('keeps every answer after a failure and repeats the same submission ID', async () => {
    const user = await open();
    await fillRequired(user);
    answers = [problem(503, 'dependency_unavailable'), 'network'];
    await user.click(send());
    expect(await screen.findByRole('alert')).toHaveTextContent(/Your report was not sent.*trace-1/);
    expect(screen.getByLabelText('Title')).toHaveValue('Pay button freezes');
    await user.click(send());
    await waitFor(() => expect(posts()).toHaveLength(2));
    await user.click(await screen.findByRole('button', { name: 'Send report' }));
    await screen.findByRole('heading', { name: 'Report RK-1042 received.' });
    expect(new Set([0, 1, 2].map((index) => sent(index).submissionId)).size).toBe(1);
  });

  it('uses a new submission ID after an edit', async () => {
    const user = await open();
    await fillRequired(user);
    answers = [problem(500, 'unexpected_error')];
    await user.click(send());
    await screen.findByRole('alert');
    await user.type(screen.getByLabelText('Title'), '!');
    await user.click(send());
    await screen.findByRole('heading', { name: 'Report RK-1042 received.' });
    expect(sent(1).submissionId).not.toBe(sent(0).submissionId);
  });

  it('sends once although the button is pressed twice', async () => {
    const user = await open();
    await fillRequired(user);
    await user.dblClick(send());
    await screen.findByRole('heading', { name: 'Report RK-1042 received.' });
    expect(posts()).toHaveLength(1);
  });

  it('counts down after too many reports and then allows another try', async () => {
    const user = await open();
    await fillRequired(user);
    answers = [{ ...problem(429, 'rate_limited'), headers: { 'retry-after': '2' } }];
    await user.click(send());
    // The announcement for screen readers. It must not count the minutes spent on the form.
    expect(await screen.findByRole('alert')).toHaveTextContent('Please wait 2 seconds.');
    expect(send()).toBeDisabled();
    await waitFor(() => expect(send()).toBeEnabled(), { timeout: 4000 });
  });

  it('marks the fields that the service refuses', async () => {
    const user = await open();
    await fillRequired(user);
    answers = [problem(400, 'validation_failed', { errorCodes: { 'steps[0]': ['length'] } })];
    await user.click(send());
    expect(await screen.findByText('Fix 1 thing, then send again')).toBeInTheDocument();
    expect(screen.getByLabelText('Step 1')).toBeInvalid();
  });

  it('adds, focuses and removes steps, and always keeps one', async () => {
    const user = await open();
    expect(screen.queryByRole('button', { name: 'Remove step 1' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add step' }));
    expect(screen.getByLabelText('Step 2')).toHaveFocus();
    await user.keyboard('Tap Pay');
    await user.click(screen.getByRole('button', { name: 'Remove step 1' }));
    expect(screen.getByLabelText('Step 1')).toHaveValue('Tap Pay');
    expect(screen.getByLabelText('Step 1')).toHaveFocus();
  });

  it('lets people correct, confirm and leave out their device', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Change' }));
    await user.selectOptions(screen.getByLabelText('Browser'), 'Firefox');
    await user.selectOptions(screen.getByLabelText('Platform'), 'Unknown');
    await user.click(screen.getByLabelText('These details are correct'));
    await fillRequired(user);
    await user.click(send());
    expect(screen.getByLabelText('Platform')).toBeInvalid();
    await user.click(screen.getByRole('button', { name: 'Leave out device details' }));
    await user.click(send());
    await screen.findByRole('heading', { name: 'Report RK-1042 received.' });
    expect(sent(0)).toMatchObject({ environment: null });
  });

  it('refuses a file that is not an image and accepts a real one', async () => {
    const user = await open();
    const input = screen.getByLabelText('Screenshot');
    await user.upload(input, new File(['hello'], 'fake.png', { type: 'image/png' }));
    expect(await screen.findByText('This file can’t be used')).toBeInTheDocument();

    vi.stubGlobal('createImageBitmap', () =>
      Promise.resolve({ width: 100, height: 100, close: () => undefined }),
    );
    URL.createObjectURL = () => 'blob:preview';
    URL.revokeObjectURL = vi.fn();
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], 'a.png', {
      type: 'image/png',
    });
    await user.upload(input, png);
    expect(await screen.findByAltText('Your screenshot')).toHaveAttribute('src', 'blob:preview');
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
    vi.unstubAllGlobals();
  });

  it('warns before a started report is lost, and not before', async () => {
    const user = await open();
    const leave = () => {
      const event = new Event('beforeunload', { cancelable: true });
      act(() => void window.dispatchEvent(event));
      return event.defaultPrevented;
    };
    expect(leave()).toBe(false);
    await user.type(screen.getByLabelText('Title'), 'P');
    expect(leave()).toBe(true);
  });
});

describe('reporting link', () => {
  it('explains a link that no longer works', async () => {
    fakeApi(() => problem(404, 'link_unavailable'));
    render(<IntakePage token={token} />);
    expect(await screen.findByRole('heading', { name: 'This link isn’t working' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('offers another try when the form cannot be loaded', async () => {
    let online = false;
    fakeApi(() => (online ? { status: 200, body: { projectName: 'Acme Store' } } : 'network'));
    render(
      <ToastProvider>
        <IntakePage token={token} />
      </ToastProvider>,
    );
    const again = await screen.findByRole('button', { name: 'Try again' });
    online = true;
    await userEvent.click(again);
    expect(await screen.findByRole('heading', { name: 'Report a problem' })).toBeInTheDocument();
  });
});
