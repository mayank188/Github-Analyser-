import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut as firebaseSignOut,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [notification, setNotification] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return () => unsubscribe();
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
      const message = error.code?.replace('auth/', '').replace(/-/g, ' ') || 'Login failed';
      setAuthError(message);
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
      const message = error.code?.replace('auth/', '').replace(/-/g, ' ') || 'Registration failed';
      setAuthError(message);
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      notify('Signed in with Google');
      return result.user;
    } catch (error) {
      const message = error.code?.replace('auth/', '').replace(/-/g, ' ') || 'Google sign in failed';
      setAuthError(message);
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
      const message = error.code?.replace('auth/', '').replace(/-/g, ' ') || 'Password reset failed';
      setAuthError(message);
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
