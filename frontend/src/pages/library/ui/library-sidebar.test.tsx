import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LibrarySidebar } from './library-sidebar';

describe('LibrarySidebar', () => {
  it('links to the library and to a new analysis', () => {
    render(<LibrarySidebar />);
    expect(screen.getByRole('link', { name: 'My Library' })).toHaveAttribute('href', '/library');
    expect(screen.getByRole('link', { name: 'My Library' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'New Analysis' })).toHaveAttribute('href', '/analyze');
  });

  it('points to the privacy section of the home page', () => {
    render(<LibrarySidebar />);
    expect(screen.getByRole('link', { name: /Learn more/ })).toHaveAttribute('href', '/#privacy');
  });
});
