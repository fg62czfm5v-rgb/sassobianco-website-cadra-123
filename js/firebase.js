// Firebase configuration — zëvendëso me të dhënat e tua nga Firebase Console
// https://console.firebase.google.com/
const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let firebaseReady = false;
let firebaseDb = null;

function initFirebase() {
  if (FIREBASE_CONFIG.apiKey === "YOUR_API_KEY") {
    console.log("Firebase: nuk u konfigurua. Rezervimet ruhen vetëm në localStorage.");
    return;
  }
  try {
    firebase.initializeApp(FIREBASE_CONFIG);
    firebaseDb = firebase.database();
    firebase.auth().signInAnonymously().catch(e => console.warn("Firebase auth:", e));
    firebaseReady = true;
    console.log("Firebase: gati!");
  } catch (e) {
    console.warn("Firebase: gabim gjatë inicializimit:", e);
  }
}

function saveBookingToFirebase(booking) {
  if (!firebaseReady || !firebaseDb) return Promise.resolve();
  return firebaseDb.ref('bookings/' + booking.id).set(booking);
}

function removeBookingFromFirebase(id) {
  if (!firebaseReady || !firebaseDb) return Promise.resolve();
  return firebaseDb.ref('bookings/' + id).remove();
}

function listenBookings(callback) {
  if (!firebaseReady || !firebaseDb) {
    // Fallback: read from localStorage
    callback(getLocalBookings());
    return;
  }
  firebaseDb.ref('bookings').on('value', snapshot => {
    const data = snapshot.val();
    const list = data ? Object.values(data) : [];
    // Sync to localStorage
    localStorage.setItem('bt_bookings', JSON.stringify(list));
    callback(list);
  });
}

function getLocalBookings() {
  try { return JSON.parse(localStorage.getItem('bt_bookings')) || []; } catch(e) { return []; }
}

// Hide Firebase config hint from staff page
function isFirebaseConfigured() {
  return FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY";
}
