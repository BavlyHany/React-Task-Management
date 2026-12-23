import { getMe, isAuthenticated, logout } from './api';

describe('Auth Session Helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null and false when no session exists', () => {
    expect(getMe()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });

  it('returns user and true when valid token and user exist', () => {
    const user = { id: '1', name: 'Test User', email: 'test@example.com' };
    localStorage.setItem('tf_token', 'mock-token');
    localStorage.setItem('tf_user', JSON.stringify(user));

    expect(getMe()).toEqual(user);
    expect(isAuthenticated()).toBe(true);
  });

  it('returns null when stored user JSON is invalid', () => {
    localStorage.setItem('tf_user', '{invalid-json');
    expect(getMe()).toBeNull();
  });

  it('clears token and user on logout', () => {
    localStorage.setItem('tf_token', 'mock-token');
    localStorage.setItem('tf_user', JSON.stringify({ id: '1', name: 'A', email: 'a@b.com' }));

    logout();

    expect(localStorage.getItem('tf_token')).toBeNull();
    expect(localStorage.getItem('tf_user')).toBeNull();
  });
});