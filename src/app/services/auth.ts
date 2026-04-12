import { Injectable } from '@angular/core';
import { auth } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // REGISTER
  register(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  // LOGIN
  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // LOGOUT
  logout() {
    return signOut(auth);
  }

  // CURRENT USER
  getUser() {
    return auth.currentUser;
  }

  getCurrentUserPromise(): Promise<any> {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, (user) => {
      resolve(user);
    }, reject);
  });
}
}