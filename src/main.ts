// src/main.ts

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';  // standalone component

// 🔥 Firebase imports
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { firebaseConfig } from './app/firebase.config';  // તારી config

// 🔥 Firebase initialization
const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp); // Firestore instance
export const auth = getAuth(firebaseApp);    // Auth instance

// 🔥 Bootstrap Angular
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));



 // local host and it is very useful about that and it is help me alot and many 