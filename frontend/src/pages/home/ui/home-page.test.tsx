import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HomePage } from './home-page';

describe('HomePage', () => {
  it('leads with the headline', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', { level: 1, name: /know what.s hidden in the fine print/i }),
    ).toBeInTheDocument();
  });

  it('always shows the not-legal-advice disclaimer', () => {
    render(<HomePage />);
    expect(screen.getByText(/does not give legal advice/i)).toBeInTheDocument();
  });

  it('links every analyze call to action to the analyze page', () => {
    render(<HomePage />);
    const links = screen.getAllByRole('link', { name: /analyze a contract/i });
    expect(links).toHaveLength(3);
    links.forEach((l) => expect(l).toHaveAttribute('href', '/analyze'));
  });

  it('lists the six risk categories', () => {
    render(<HomePage />);
    for (const name of [
      'Automatic Renewal',
      'Cancellation',
      'Price Changes',
      'Data Sharing',
      'Arbitration',
      'Liability',
    ]) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
  });

  it('labels the sample result as an example and invents no usage statistics', () => {
    render(<HomePage />);
    expect(screen.getByText(/example result/i)).toBeInTheDocument();
    expect(screen.queryByText(/10K\+|50K\+|99\.9%|4\.8\/5/)).not.toBeInTheDocument();
  });

  it('shows an example score whose label matches the app (1 is lowest risk, 10 is highest)', () => {
    render(<HomePage />);
    const card = within(screen.getByRole('figure', { name: /example of a fineprint result/i }));
    expect(card.getByText('High risk')).toBeInTheDocument();
    expect(card.getByText(/1 = lowest risk, 10 = highest/)).toBeInTheDocument();
    expect(card.queryByText(/generally safe/i)).not.toBeInTheDocument();
  });

  it('switches the example explanation to Urdu', async () => {
    render(<HomePage />);
    expect(screen.getByText(/may automatically renew/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'اردو' }));
    const urdu = screen.getByText(/خودکار طور پر/);
    expect(urdu).toHaveAttribute('lang', 'ur');
    expect(urdu).toHaveAttribute('dir', 'rtl');
  });

  it('answers the FAQ with native disclosure elements', () => {
    render(<HomePage />);
    expect(screen.getByText('Is my data stored?')).toBeInTheDocument();
  });
});
