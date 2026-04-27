import { Injectable } from '@angular/core';
import { auth } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // 🔐 REGISTER
  register(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  // 🔐 LOGIN
  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // 🔓 LOGOUT
  logout() {
    return signOut(auth);
  }

  // 👤 CURRENT USER (SYNC)
  getUser(): User | null {
    return auth.currentUser;
  }

  // 👤 CURRENT USER (ASYNC)
  getCurrentUserPromise(): Promise<User | null> {
    return new Promise((resolve, reject) => {
      onAuthStateChanged(
        auth,
        (user) => resolve(user),
        (error) => reject(error)
      );
    });
  }
}