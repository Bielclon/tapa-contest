import { initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

// Los datos de tu proyecto de Firebase van en un archivo .env.local
// (copia .env.example y rellénalo; el README explica dónde encontrarlos).
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigurado = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// Sin esos datos la web funciona igual, en "modo prueba" (todo se guarda en este navegador).
export const db = firebaseConfigurado ? getFirestore(initializeApp(firebaseConfig)) : null;

// Solo para pruebas en el ordenador con el emulador de Firebase (p. ej. "127.0.0.1:8080").
const emulador = import.meta.env.VITE_FIRESTORE_EMULATOR;
if (db && emulador) {
  const [servidor, puerto] = emulador.split(":");
  connectFirestoreEmulator(db, servidor, Number(puerto));
}
