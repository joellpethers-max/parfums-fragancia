// Conexión de la tienda. Con "firebase: null" los perfumes salen de tienda/catalogo.json y las compras se consultan por WhatsApp.
// Al crear el proyecto de Firebase, acá van sus datos. Son públicos por diseño; la seguridad está en firestore.rules.
export const CONFIG = {
  firebase: // Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCq_tAGa3OQnY6PZIh0-EICP4gHvoo5m24",
  authDomain: "parfums-fragancia.firebaseapp.com",
  projectId: "parfums-fragancia",
  storageBucket: "parfums-fragancia.firebasestorage.app",
  messagingSenderId: "1015254778130",
  appId: "1:1015254778130:web:a1ecb6f94accd3201db3cb",
  measurementId: "G-VG3W0H12WR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);,
  catalogo: 'tienda/', // perfumes y fotos de arranque: se usan hasta que se guarde el primer cambio desde el panel
  admins: ['joellpethers@gmail.com'], // en minúsculas; si cambia, cambiarlo también en firestore.rules
};
