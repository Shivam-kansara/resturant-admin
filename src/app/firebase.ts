import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "./firebase.config";
import { getAuth } from "firebase/auth";
const app = initializeApp(firebaseConfig);

// 🔥 THIS IS IMPORTANT (DB EXPORT)
export const db = getFirestore(app);  
export const auth = getAuth(app);
// styleUrl :  './dashboard.css'