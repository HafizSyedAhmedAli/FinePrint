import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Checklist } from './checklist';

describe('Checklist', () => {
  it('has one tickable item per category found, once each', () => {
    render(
      <Checklist
        language="en"
        findings={[
          { category: 'ARBITRATION' },
          { category: 'ARBITRATION' },
          { category: 'LIABILITY' },
        ]}
      />,
    );
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
    expect(screen.getByText(/opt out of arbitration/)).toBeInTheDocument();
  });

  it('is written in Urdu on request', () => {
    render(<Checklist language="ur" findings={[{ category: 'AUTO_RENEWAL' }]} />);
    expect(screen.getByText('چیک لسٹ')).toBeInTheDocument();
  });

  it('says when there is nothing to check', () => {
    render(<Checklist language="en" findings={[]} />);
    expect(screen.getByText('Nothing to check from these results.')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});
