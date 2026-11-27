
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getDatabase, ref, set, update, push, remove, onValue, onDisconnect } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

import { getAuth, signInAnonymously, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyBsPhqSvEAPo9fLg8kXPFWVJrlg2tVWLEI",
    authDomain: "kuuki-no-iro.firebaseapp.com",
    databaseURL: "https://kuuki-no-iro-default-rtdb.firebaseio.com/",
    projectId: "kuuki-no-iro",
    storageBucket: "kuuki-no-iro.firebasestorage.app",
    messagingSenderId: "511426141155",
    appId: "1:511426141155:web:f48f4dd46578f46ffdded6"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);
export const auth = getAuth(app);

export {
  ref, set, update, push, remove,
  onValue, onDisconnect, signInAnonymously, signOut
};


