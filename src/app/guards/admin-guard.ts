import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export const adminGuard = () => {
  const router = inject(Router);

  return new Promise<boolean>((resolve) => {

    onAuthStateChanged(auth, async (user) => {

      if (!user || !user.email) {
        router.navigate(['/login']);
        resolve(false);
        return;
      }

      const email = user.email.trim();

      const userDoc = await getDoc(doc(db, 'users', email));

      if (userDoc.exists() && userDoc.data()['role'] === 'admin') {
        resolve(true);
      } else {
        router.navigate(['/dashboard']);
        resolve(false);
      }

    });

  });

};