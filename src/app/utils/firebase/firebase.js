"use client";

import { setFirebaseToken } from "@/app/redux/slices/authSlice";
import { initializeApp } from "@firebase/app";
import {
  getDatabase,
  ref,
  set,
  update,
  push,
  onValue,
} from "firebase/database";
// import { getMessaging, getToken, onMessage } from "firebase/messaging";
// import {  getToken, onMessage } from "firebase/messaging";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
};

// Initialize Firebase services
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const messaging = null;
// const messaging = getMessaging(app);
const storage = getStorage(app);

async function generateFirebaseToken() {
  // try {
  //   const currentToken = await getToken(messaging, {
  //     vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
  //   });
  //   if (currentToken) {
  //     localStorage.setItem(process.env.NEXT_PUBLIC_DEVICE_TOKEN, currentToken);
  //   } else {
  //   }
  // } catch (error) {
  //   console.error("Error generating Firebase token:", error);
  // }
}

export function requestNotificationPermission() {
  // if (!("Notification" in window)) {
  //   alert("This browser does not support notifications.");
  //   return;
  // }
  // if (Notification.permission === "granted") {
  //   generateFirebaseToken();
  // } else if (Notification.permission !== "granted") {
  //   Notification.requestPermission().then((permission) => {
  //     if (permission === "granted") {
  //       generateFirebaseToken();
  //     }
  //   });
  // }
}

// Listen for messages while app is open
// onMessage(messaging, (payload) => {});

export {
  app,
  database,
  generateFirebaseToken,
  storage,
  ref,
  set,
  update,
  push,
  onValue,
};
