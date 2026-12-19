import { describe, expect, it } from 'vitest';
import { problemFor, SERVER_PROBLEM } from './problem';

describe('problemFor', () => {
  it.each([500, 502, 503, 504])('blames the server, not the person, for a %i', (status) => {
    expect(problemFor('sign-in', status)).toEqual({ field: 'password', text: SERVER_PROBLEM });
    expect(problemFor('register', status)).toEqual({ field: 'password', text: SERVER_PROBLEM });
  });

  it('says too many attempts only for a 429', () => {
    expect(problemFor('sign-in', 429).text).toMatch(/^Too many attempts/);
    expect(problemFor('register', 429).text).toMatch(/^Too many attempts/);
    expect(problemFor('sign-in', 500).text).not.toMatch(/Too many/);
  });

  it('keeps a wrong password vague on sign-in', () => {
    const wrong = { field: 'password', text: 'Email or password is incorrect.' };
    expect(problemFor('sign-in', 401)).toEqual(wrong);
    expect(problemFor('sign-in', 400)).toEqual(wrong);
  });

  it('points at the email when registering goes wrong because of it', () => {
    expect(problemFor('register', 409)).toEqual({
      field: 'email',
      text: 'This email already has an account.',
    });
    expect(problemFor('register', 400)).toEqual({
      field: 'email',
      text: 'Check the email address, then try again.',
    });
    expect(problemFor('register', 403)).toEqual({
      field: 'email',
      text: 'New accounts are currently closed.',
    });
  });
});
