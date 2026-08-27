// Firebase configuration for the Best-U Admin Panel
// Connects to the same Firebase project as the Flutter app
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCoNRoI3K53axPR5pv4Iz0jHhGkaywan04',
  authDomain: 'best-u-29f84.firebaseapp.com',
  projectId: 'best-u-29f84',
  storageBucket: 'best-u-29f84.firebasestorage.app',
  messagingSenderId: '584745873347',
  appId: '1:584745873347:web:99c7f758f59047e103d776',
  measurementId: 'G-L20BJGNKDM',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
