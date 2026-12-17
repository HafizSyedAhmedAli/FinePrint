import { describe, expect, it } from 'vitest';
import { messages } from './messages';
import { worstSeverity } from './severity';

describe('worstSeverity', () => {
  it('returns null for no findings', () => {
    expect(worstSeverity([])).toBeNull();
  });

  it('picks the most severe', () => {
    expect(worstSeverity([{ severity: 'LOW' }, { severity: 'HIGH' }, { severity: 'MEDIUM' }])).toBe(
      'HIGH',
    );
  });
});

describe('messages', () => {
  it('has the same codes in both languages', () => {
    expect(Object.keys(messages.ur.codes)).toEqual(Object.keys(messages.en.codes));
  });
});
