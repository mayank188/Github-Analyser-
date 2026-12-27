import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithRedirect,
  getRedirectResult,
  signOut as firebaseSignOut,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

const AuthContext = createContext();

const getAuthErrorMessage = (error, fallback) => {
  if (error?.code === 'auth/invalid-credential') {
    return 'Email or password is incorrect. If you are new, register first.';
  }
  if (error?.code === 'auth/unauthorized-domain') {
    return 'This site is not authorized for sign-in. Add its domain in Firebase Authentication settings.';
  }
  if (error?.code === 'auth/redirect-cancelled-by-user') {
    return 'Google sign-in was cancelled. No account was signed in.';
  }
  return error?.code?.replace('auth/', '').replace(/-/g, ' ') || fallback;
};

let redirectResultPromise;

const getInitialRedirectResult = () => {
  if (!redirectResultPromise) {
    redirectResultPromise = getRedirectResult(auth);
  }
  return redirectResultPromise;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [notification, setNotification] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe;
    let redirectUser = null;

    const watchAuthState = () => {
      if (!active) return;
      unsubscribe = onAuthStateChanged(
        auth,
        (currentUser) => {
          if (!active) return;
          setUser(currentUser || redirectUser);
          redirectUser = null;
          setAuthReady(true);
        },
        (error) => {
          if (!active) return;
          setAuthError(getAuthErrorMessage(error, 'Authentication state check failed'));
          setAuthReady(true);
        }
      );
    };

    const restoreRedirectResult = async () => {
      try {
        const result = await getInitialRedirectResult();
        if (active && result?.user) {
          redirectUser = result.user;
          setUser(result.user);
          setAuthReady(true);
        }
      } catch (error) {
        if (active) setAuthError(getAuthErrorMessage(error, 'Google sign in failed'));
      } finally {
        watchAuthState();
      }
    };

    restoreRedirectResult();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const notify = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 4800);
  };

  const clearError = () => setAuthError('');

  const loginWithEmail = async (email, password, remember) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      const result = await signInWithEmailAndPassword(auth, email, password);
      notify('Welcome back!');
      return result.user;
    } catch (error) {
      setAuthError(getAuthErrorMessage(error, 'Login failed'));
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const registerWithEmail = async (email, password, remember) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      notify('Account created successfully');
      return result.user;
    } catch (error) {
      setAuthError(getAuthErrorMessage(error, 'Registration failed'));
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      setAuthError(getAuthErrorMessage(error, 'Google sign in failed'));
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const resetPassword = async (email) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      notify('Password reset sent to your email');
    } catch (error) {
      setAuthError(getAuthErrorMessage(error, 'Password reset failed'));
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const signOutUser = async () => {
    setAuthLoading(true);
    try {
      await firebaseSignOut(auth);
      notify('Logged out successfully');
    } catch (error) {
      setAuthError('Logout failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const value = useMemo(() => ({
    user,
    authReady,
    authLoading,
    authError,
    notification,
    loginWithEmail,
    registerWithEmail,
    signInWithGoogle,
    resetPassword,
    signOutUser,
    clearError,
    notify,
  }), [user, authReady, authLoading, authError, notification]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
