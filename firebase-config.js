
// ========================================
// STUDYSUPPORT FIREBASE CONFIGURATION
// ========================================

// FIREBASE IMPORTS

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getDatabase
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// ========================================
// FIREBASE PROJECT CONFIGURATION
// ========================================

const firebaseConfig = {

    apiKey: "AIzaSyCTBbxgcjxFf6skf2jtqbEZ21t3MbPxltg",

    authDomain: "studysupport-95b3c.firebaseapp.com",

    databaseURL: "https://studysupport-95b3c-default-rtdb.asia-southeast1.firebasedatabase.app",

    projectId: "studysupport-95b3c",

    storageBucket: "studysupport-95b3c.firebasestorage.app",

    messagingSenderId: "477153497209",

    appId: "1:477153497209:web:39ef67da08df0a891d84a8"

};


// ========================================
// INITIALIZE FIREBASE
// ========================================

const app = initializeApp(firebaseConfig);

const database = getDatabase(app);

const auth = getAuth(app);


// ========================================
// ADMIN CONFIGURATION
// ========================================

const ADMIN_UID = "Wu9n1CzGzQcUk7K34uDIEWMdWl83";


// ========================================
// EXPORT FIREBASE SERVICES
// ========================================

export {

    app,

    database,

    auth,

    ADMIN_UID

};

console.log("StudySupport Firebase initialized.");
