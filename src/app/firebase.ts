import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { firebaseConfig } from "./firebase.config";

const app = initializeApp(firebaseConfig);

// 🔥 FIRESTORE
export const db = getFirestore(app);

// 🔥 AUTH
export const auth = getAuth(app);   