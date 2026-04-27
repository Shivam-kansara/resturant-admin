import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export const adminGuard: CanActivateFn = async () => {

  const router = inject(Router);

  const user = auth.currentUser;

  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  try {

    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists() && userSnap.data()['role'] === 'admin') {
      return true;
    }

    router.navigate(['/menu']);
    return false;

  } catch (error) {
    console.log(error);
    router.navigate(['/menu']);
    return false;
  }
};