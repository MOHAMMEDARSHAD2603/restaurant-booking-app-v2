import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCPsykkbFuMxX_ddqKRpPaPArCsmzgu734',
  authDomain: 'foodslot-4a8c8.firebaseapp.com',
  projectId: 'foodslot-4a8c8',
  storageBucket: 'foodslot-4a8c8.appspot.com', // ✅ corrected domain
  messagingSenderId: '648227287847',
  appId: '1:648227287847:web:1be841a5003de71b6aef02',
};

// ✅ Prevent reinitialization
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);