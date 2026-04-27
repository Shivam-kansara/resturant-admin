import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { auth } from '../firebase';

export const authGuard: CanActivateFn = () => {

  const router = inject(Router);

  const user = auth.currentUser;

  if (user) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};