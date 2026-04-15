import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

export const authGuard: CanActivateFn = () => {

  const router = inject(Router);

  return new Promise<boolean>((resolve) => {

    const unsubscribe = onAuthStateChanged(auth, (user) => {

      unsubscribe(); // 🔥 IMPORTANT (memory leak avoid)

      if (user) {
        resolve(true);
      } else {
        router.navigate(['/login']);
        resolve(false);
      }

    });

  });

};