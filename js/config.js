// Conexión de la tienda. Los datos de Firebase son públicos por diseño; la seguridad está en firestore.rules.
// Con "firebase: null" los perfumes salen de tienda/catalogo.json y las compras se consultan por WhatsApp.
export const CONFIG = {
  firebase: {
    apiKey: 'AIzaSyCq_tAGa3OQnY6PZIh0-EICP4gHvoo5m24', authDomain: 'parfums-fragancia.firebaseapp.com', projectId: 'parfums-fragancia',
    storageBucket: 'parfums-fragancia.firebasestorage.app', messagingSenderId: '1015254778130', appId: '1:1015254778130:web:a1ecb6f94accd3201db3cb',
  },
  catalogo: 'tienda/', // perfumes y fotos de arranque: se usan hasta que se guarde el primer cambio desde el panel
  admins: ['joellpethers@gmail.com'], // en minúsculas; si cambia, cambiarlo también en firestore.rules
};
