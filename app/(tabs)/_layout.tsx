import { Slot, useRouter } from 'expo-router';
import { User } from 'firebase/auth';
import { useEffect } from 'react';
import { auth } from '../../lib/firebaseConfig';

export default function Layout() {
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user: User | null) => {
      if (!user) {
        // ✅ FIX: Use relative path with object form to bypass type error
        router.replace({ pathname: '../auth/Login' });
      }
    });

    return () => unsubscribe();
  }, []);

  return <Slot />;
}