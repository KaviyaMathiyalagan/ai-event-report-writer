import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDyIfpS7JcLJjkp8cKfspY08Kp34wENXR8",
  authDomain: "ai-event-report-writer.firebaseapp.com",
  projectId: "ai-event-report-writer",
  storageBucket: "ai-event-report-writer.firebasestorage.app",
  messagingSenderId: "518662339767",
  appId: "1:518662339767:web:f956fb9dacd57ff5fe2132",
  measurementId: "G-J220Z9NF21",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
};
