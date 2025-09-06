import { getApp, getApps, initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBwfW6XzUG-V_37Ch-oqxKwHHY25TLOzbk",
  authDomain: "preppilot-949f3.firebaseapp.com",
  projectId: "preppilot-949f3",
  storageBucket: "preppilot-949f3.firebasestorage.app",
  messagingSenderId: "750285255244",
  appId: "1:750285255244:web:4322d3d54954b114a2fae9",
  measurementId: "G-68GYKTZCC4"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
// const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);