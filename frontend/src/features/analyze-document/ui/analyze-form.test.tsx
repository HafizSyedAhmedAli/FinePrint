import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const analyze = vi.fn();
vi.mock('@/entities/analysis', () => ({ analyze: (input: unknown) => analyze(input) }));

import { AnalyzeForm } from './analyze-form';

const longText = 'This subscription renews automatically. '.repeat(3);
const pdf = () => new File(['%PDF-'], 'terms.pdf', { type: 'application/pdf' });

const openPasteTab = () => userEvent.click(screen.getByRole('tab', { name: 'Paste Text' }));
// Pasting is one event; typing 100+ characters key by key can exceed the timeout on slow machines.
const pasteText = async (value: string) => {
  await openPasteTab();
  await userEvent.click(screen.getByLabelText('Contract text'));
  await userEvent.paste(value);
};
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Analyze Document' }));

describe('AnalyzeForm', () => {
  beforeEach(() => {
    analyze.mockReset();
  });

  it('starts on the upload tab', () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    expect(screen.getByRole('tab', { name: 'Upload PDF' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('Drag and drop your PDF here')).toBeInTheDocument();
    expect(screen.getByText('Supported: PDF files (max 10 MB)')).toBeInTheDocument();
  });

  it('rejects short text without calling the API', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    await openPasteTab();
    await userEvent.type(screen.getByLabelText('Contract text'), 'too short');
    await submit();
    expect(screen.getByRole('alert')).toHaveTextContent('at least 100 characters');
    expect(analyze).not.toHaveBeenCalled();
  });

  it('asks for a file when none was chosen', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    await submit();
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a PDF');
    expect(analyze).not.toHaveBeenCalled();
  });

  it('sends pasted text and reports the result', async () => {
    analyze.mockResolvedValue({ score: 4 });
    const onResult = vi.fn();
    render(<AnalyzeForm onResult={onResult} />);
    await pasteText(longText);
    await submit();
    expect(analyze).toHaveBeenCalledWith(longText);
    expect(onResult).toHaveBeenCalledWith({ score: 4 }, { fileName: null, fileSize: null });
  });

  it('sends the chosen PDF', async () => {
    analyze.mockResolvedValue({});
    render(<AnalyzeForm onResult={vi.fn()} />);
    const file = pdf();
    await userEvent.upload(screen.getByLabelText('Upload a PDF'), file);
    expect(screen.getByText('terms.pdf')).toBeInTheDocument();
    await submit();
    expect(analyze).toHaveBeenCalledWith(file);
  });

  it('accepts a PDF dropped on the zone', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    const zone = screen
      .getByText('Drag and drop your PDF here')
      .closest('div[data-dragging], div')!.parentElement!;
    fireEvent.drop(zone, { dataTransfer: { files: [pdf()] } });
    expect(await screen.findByText('terms.pdf')).toBeInTheDocument();
  });

  it('shows the chosen file in its own panel and swaps it for a different one', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    const input = screen.getByLabelText('Upload a PDF');
    await userEvent.upload(input, pdf());
    expect(screen.getByRole('heading', { name: 'Your Document' })).toBeInTheDocument();
    expect(screen.queryByText('Drag and drop your PDF here')).not.toBeInTheDocument();

    await userEvent.upload(input, new File(['%PDF-'], 'other.pdf', { type: 'application/pdf' }));
    expect(screen.getByText('other.pdf')).toBeInTheDocument();
    expect(screen.queryByText('terms.pdf')).not.toBeInTheDocument();
  });

  it('covers the page with the loading screen while a slow analysis runs', async () => {
    let finish: (value: unknown) => void = () => {};
    analyze.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    render(<AnalyzeForm onResult={vi.fn()} />);
    await pasteText(longText);
    await submit();
    expect(await screen.findByText('Analyzing your document, please wait…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Analyzing…' })).toBeDisabled();
    finish({ score: 1 });
    await waitFor(() =>
      expect(screen.queryByText('Analyzing your document, please wait…')).not.toBeInTheDocument(),
    );
  });

  it('does not flash the loading screen for a quick analysis', async () => {
    analyze.mockResolvedValue({ score: 1 });
    render(<AnalyzeForm onResult={vi.fn()} />);
    await pasteText(longText);
    await submit();
    expect(screen.queryByText('Analyzing your document, please wait…')).not.toBeInTheDocument();
  });

  it('lets the person remove the chosen file', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    await userEvent.upload(screen.getByLabelText('Upload a PDF'), pdf());
    await userEvent.click(screen.getByRole('button', { name: 'Remove file' }));
    expect(screen.getByText('Drag and drop your PDF here')).toBeInTheDocument();
  });

  it('refuses a file that is too large without calling the API', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    const big = new File(['x'], 'big.pdf', { type: 'application/pdf' });
    Object.defineProperty(big, 'size', { value: 11 * 1024 * 1024 });
    await userEvent.upload(screen.getByLabelText('Upload a PDF'), big);
    expect(screen.getByRole('alert')).toHaveTextContent('limit is 10 MB');
    expect(screen.queryByText('big.pdf')).not.toBeInTheDocument();
    expect(analyze).not.toHaveBeenCalled();
  });

  it('keeps the pasted text when switching tabs and back', async () => {
    render(<AnalyzeForm onResult={vi.fn()} />);
    await pasteText(longText);
    await userEvent.click(screen.getByRole('tab', { name: 'Upload PDF' }));
    await openPasteTab();
    expect(screen.getByLabelText('Contract text')).toHaveValue(longText);
  });

  it('shows an error when the request fails', async () => {
    analyze.mockRejectedValue(new Error('The PDF could not be read'));
    render(<AnalyzeForm onResult={vi.fn()} />);
    await pasteText(longText);
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('The PDF could not be read');
  });
});
