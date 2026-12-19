import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TextField } from './text-field';

describe('TextField (auth variant)', () => {
  it('keeps the field findable by its label', () => {
    render(<TextField variant="auth" label="Password" type="password" />);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('reveals and hides a password with the toggle', async () => {
    render(<TextField variant="auth" label="Password" type="password" />);
    const field = screen.getByLabelText('Password');
    await userEvent.click(screen.getByRole('button', { name: 'Show characters' }));
    expect(field).toHaveAttribute('type', 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Hide characters' }));
    expect(field).toHaveAttribute('type', 'password');
  });

  it('has no toggle on a non-password field', () => {
    render(<TextField variant="auth" label="Email" type="email" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows the error instead of the hint and links it to the field', () => {
    render(
      <TextField
        variant="auth"
        label="Password"
        hint="At least 10 characters."
        error="Too short"
      />,
    );
    expect(screen.queryByText('At least 10 characters.')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('Too short');
  });
});
