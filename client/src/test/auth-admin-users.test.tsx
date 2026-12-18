import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../context/AuthContext';

const mockDoc = vi.fn((_db: unknown, col: string, uid: string) => ({ col, uid }));
const mockGetDoc = vi.fn();
const mockSignIn = vi.fn();
const mockSignOut = vi.fn(async (_a?: unknown) => {});
let authCallback: ((user: { uid: string; email: string } | null) => void) | null = null;

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((_auth: unknown, cb: typeof authCallback) => {
    authCallback = cb;
    cb(null);
    return () => {};
  }),
  signInWithEmailAndPassword: (a: unknown, e: unknown, p: unknown) =>
    mockSignIn(a, e, p),
  signOut: (a: unknown) => mockSignOut(a),
}));

vi.mock('firebase/firestore', () => ({
  doc: (db: unknown, col: string, uid: string) => mockDoc(db, col, uid),
  getDoc: (ref: unknown) => mockGetDoc(ref),
}));

vi.mock('../lib/firebase', () => ({
  isFirebaseConfigured: true,
  getFirebaseServices: () => ({
    app: {},
    auth: {},
    db: {},
  }),
}));

const Probe: React.FC = () => {
  const { user, isAdmin, authError, login } = useAuth();
  const [loginErr, setLoginErr] = React.useState('');

  return (
    <div>
      <div data-testid="state">
        {isAdmin ? `ADMIN:${user?.uid}` : 'GUEST'}
      </div>
      {authError && <div data-testid="auth-error">{authError}</div>}
      {loginErr && <div data-testid="login-error">{loginErr}</div>}
      <button
        type="button"
        onClick={() =>
          login('abdushakuraman7@gmail.com', 'pass123').catch((e: Error) =>
            setLoginErr(e.message)
          )
        }
      >
        Attempt Login
      </button>
    </div>
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  authCallback = null;
});

describe('AdminUsers verification in AuthContext', () => {
  it('verifies adminUsers/{uid} and allows active admin login', async () => {
    mockSignIn.mockResolvedValue({
      user: { uid: 'aKuN1GqEFyQtAjYbErnfQMkupca2', email: 'abdushakuraman7@gmail.com' },
    });
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        email: 'abdushakuraman7@gmail.com',
        role: 'admin',
        active: true,
      }),
    });

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Attempt Login' }));

    await waitFor(() => {
      expect(screen.getByTestId('state')).toHaveTextContent(
        'ADMIN:aKuN1GqEFyQtAjYbErnfQMkupca2'
      );
    });
    expect(mockDoc).toHaveBeenCalledWith(
      expect.anything(),
      'adminUsers',
      'aKuN1GqEFyQtAjYbErnfQMkupca2'
    );
    expect(mockSignOut).not.toHaveBeenCalled();
  });

  it('rejects and signs out a user without an adminUsers record', async () => {
    mockSignIn.mockResolvedValue({
      user: { uid: 'random-user-uid', email: 'visitor@example.com' },
    });
    mockGetDoc.mockResolvedValue({
      exists: () => false,
      data: () => undefined,
    });

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Attempt Login' }));

    await waitFor(() => {
      expect(screen.getByTestId('login-error')).toHaveTextContent(/Access denied/i);
    });
    expect(mockSignOut).toHaveBeenCalled();
    expect(screen.getByTestId('state')).toHaveTextContent('GUEST');
  });

  it('rejects and signs out an inactive admin record', async () => {
    mockSignIn.mockResolvedValue({
      user: { uid: 'aKuN1GqEFyQtAjYbErnfQMkupca2', email: 'abdushakuraman7@gmail.com' },
    });
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        email: 'abdushakuraman7@gmail.com',
        role: 'admin',
        active: false,
      }),
    });

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Attempt Login' }));

    await waitFor(() => {
      expect(screen.getByTestId('login-error')).toHaveTextContent(/Access denied/i);
    });
    expect(mockSignOut).toHaveBeenCalled();
    expect(screen.getByTestId('state')).toHaveTextContent('GUEST');
  });

  it('surfaces actionable error when Firestore denies permission to read adminUsers', async () => {
    mockSignIn.mockResolvedValue({
      user: { uid: 'aKuN1GqEFyQtAjYbErnfQMkupca2', email: 'abdushakuraman7@gmail.com' },
    });
    mockGetDoc.mockRejectedValue(new Error('Missing or insufficient permissions (permission-denied)'));

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Attempt Login' }));

    await waitFor(() => {
      expect(screen.getByTestId('login-error')).toHaveTextContent(
        /Deploy firestore\.rules/i
      );
    });
    expect(mockSignOut).toHaveBeenCalled();
  });
});
