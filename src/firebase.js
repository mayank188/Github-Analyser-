import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBsWLeiycPzuEKl1txZ6gmFr08li6k56f8',
  authDomain: 'github-analysis-5ce4a.firebaseapp.com',
  projectId: 'github-analysis-5ce4a',
  storageBucket: 'github-analysis-5ce4a.firebasestorage.app',
  messagingSenderId: '489040247705',
  appId: '1:489040247705:web:1f158faa3b965c9ba5b108',
  measurementId: 'G-ZNS3DHD2C9',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
export default app;
