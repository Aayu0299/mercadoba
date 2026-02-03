const fs = require("fs");
const path = require("path");

const swPath = path.join(__dirname, "../public/firebase-messaging-sw.js");
let content = fs.readFileSync(swPath, "utf8");

content = content
  .replace(/%%FIREBASE_API_KEY%%/g, process.env.NEXT_PUBLIC_FIREBASE_API_KEY)
  .replace(
    /%%FIREBASE_AUTH_DOMAIN%%/g,
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  )
  .replace(
    /%%FIREBASE_PROJECT_ID%%/g,
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  )
  .replace(
    /%%FIREBASE_MESSAGING_SENDER_ID%%/g,
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
  )
  .replace(/%%FIREBASE_APP_ID%%/g, process.env.NEXT_PUBLIC_FIREBASE_APP_ID);

fs.writeFileSync(swPath, content);
