// Conexión de la tienda. Con "firebase: null" los perfumes salen de tienda/catalogo.json y las compras se consultan por WhatsApp.
// Al crear el proyecto de Firebase, acá van sus datos. Son públicos por diseño; la seguridad está en firestore.rules.
export const CONFIG = {
  firebase: null,
  catalogo: 'tienda/', // perfumes y fotos de arranque: se usan hasta que se guarde el primer cambio desde el panel
  admins: ['joellpethers@gmail.com'], // en minúsculas; si cambia, cambiarlo también en firestore.rules
};
