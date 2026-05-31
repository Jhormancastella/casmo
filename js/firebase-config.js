// js/firebase-config.js
// Configuración de Firebase para casmo
// IMPORTANTE: Este archivo se carga como módulo ES6

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, getDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Tu configuración de Firebase (proporcionada por el usuario)
const firebaseConfig = {
  apiKey: "AIzaSyBG6pAJk_JgxWHwdVipEQdVE8CDfBWHXwo",
  authDomain: "casmo-a49a7.firebaseapp.com",
  projectId: "casmo-a49a7",
  storageBucket: "casmo-a49a7.firebasestorage.app",
  messagingSenderId: "279886673474",
  appId: "1:279886673474:web:e698148b29ad19257c9fdb"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// UID del administrador (REEMPLAZAR con el UID real de Firebase Console)
// Para obtenerlo: Firebase Console → Authentication → Users → Copiar "User UID"
export const ADMIN_UID = "jpwb6ERyZYY8lf7EA6FV5l4lojG2";

// Exportar para usar en otros módulos
export { db, auth, collection, addDoc, updateDoc, deleteDoc, doc, getDoc, onSnapshot, query, orderBy, serverTimestamp, signInWithEmailAndPassword, signOut, onAuthStateChanged };

// Helper para verificar si es admin
export const isAdmin = (user) => user && user.uid === ADMIN_UID;

console.log("Firebase configurado para casmo");
