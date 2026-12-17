import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const analyze = vi.fn();
vi.mock('@/entities/analysis', () => ({ analyze: (input: unknown) => analyze(input) }));

import { AnalyzeForm } from './analyze-form';

const longText = 'This subscription renews automatically. '.repeat(3);
// Pasting is one event; typing 100+ characters key by key can exceed the timeout on slow machines.
const pasteText = async (value: string) => {
  await userEvent.click(screen.getByLabelText('Or paste the text'));
  await userEvent.paste(value);
};
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Analyze' }));

describe('AnalyzeForm', () => {
  beforeEach(() => {
    analyze.mockReset();
  });

  it('rejects short text without calling the API', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    await userEvent.type(screen.getByLabelText('Or paste the text'), 'too short');
    await submit();
    expect(screen.getByRole('alert')).toHaveTextContent('at least 100 characters');
    expect(analyze).not.toHaveBeenCalled();
  });

  it('sends pasted text and reports the result', async () => {
    analyze.mockResolvedValue({ score: 4 });
    const onResult = vi.fn();
    render(<AnalyzeForm onResult={onResult} />);
    await pasteText(longText);
    await submit();
    expect(analyze).toHaveBeenCalledWith(longText);
    expect(onResult).toHaveBeenCalledWith({ score: 4 });
  });

  it('sends the chosen PDF', async () => {
    analyze.mockResolvedValue({});
    render(<AnalyzeForm onResult={vi.fn()} />);
    const file = new File(['%PDF-'], 'terms.pdf', { type: 'application/pdf' });
    await userEvent.upload(screen.getByLabelText('Upload a PDF'), file);
    await submit();
    expect(analyze).toHaveBeenCalledWith(file);
  });

  it('shows an error when the request fails', async () => {
    analyze.mockRejectedValue(new Error('The PDF could not be read'));
    render(<AnalyzeForm onResult={vi.fn()} />);
    await pasteText(longText);
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('The PDF could not be read');
  });
});
