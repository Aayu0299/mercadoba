importScripts("https://www.gstatic.com/firebasejs/8.2.0/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.2.0/firebase-messaging.js");

// staging
// const firebaseConfig = {
//   apiKey: "AIzaSyB7sR0tkVz7R27V-ahe6u-XMwOKonF5Huc",
//   authDomain: "mercadoba-sataging.firebaseapp.com",
//   projectId: "mercadoba-sataging",
//   storageBucket: "mercadoba-sataging.firebasestorage.app",
//   messagingSenderId: "224500781666",
//   appId: "1:224500781666:web:d0250fb03f400a53a9373b",
//   databaseURL: "https://mercadoba-sataging-default-rtdb.firebaseio.com",
// };

const firebaseConfig = {
  apiKey: "%%FIREBASE_API_KEY%%",
  authDomain: "%%FIREBASE_AUTH_DOMAIN%%",
  projectId: "%%FIREBASE_PROJECT_ID%%",
  messagingSenderId: "%%FIREBASE_MESSAGING_SENDER_ID%%",
  appId: "%%FIREBASE_APP_ID%%",
};

// live
// const firebaseConfig = {
//   apiKey: "AIzaSyDWJevS-DakseGmiHuAN9bzpz_IJX9oiT8",
//   authDomain: "crack-audio-431302-q4.firebaseapp.com",
//   databaseURL: "https://crack-audio-431302-q4-default-rtdb.firebaseio.com",
//   projectId: "crack-audio-431302-q4",
//   storageBucket: "crack-audio-431302-q4.appspot.com",
//   messagingSenderId: "882600544135",
//   appId: "1:882600544135:web:cf9ed7584312a0fd0bb522"
// };

firebase.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
  };
});
// messaging.onBackgroundMessage((payload) => {
//   const { title, body } = payload.notification;

//   self.registration.showNotification(title, {
//     body,
//     icon: "/icon.png",
//   });
// });
