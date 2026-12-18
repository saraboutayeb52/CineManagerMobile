import {
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';

import AsyncStorage from '@react-native-async-storage/async-storage';

import app from './firebaseConfig';

// AUTHENTIFICATION FIREBASE POUR ANDROID ET IOS
let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  auth = initializeAuth(app);
}

export default auth;