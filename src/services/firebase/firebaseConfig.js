
import { initializeApp, getApp, getApps } from 'firebase/app';

const firebaseConfig = {
  apiKey: 'AIzaSyCcEYXXPHyGgvbqVFQdx6zJzr-CTbgeAwY',
  authDomain: 'cinemanager-506fb.firebaseapp.com',
  projectId: 'cinemanager-506fb',
  storageBucket: 'cinemanager-506fb.firebasestorage.app',
  messagingSenderId: '889601524269',
  appId: '1:889601524269:web:70563357588dae8790eea4',
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

export default app;
