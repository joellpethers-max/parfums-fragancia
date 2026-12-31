// Conexión de la tienda. Con "firebase: null" la página muestra que la colección está en preparación.
// Al crear el proyecto de Firebase, acá van sus datos. Son públicos por diseño; la seguridad está en firestore.rules.
export const CONFIG = {
  firebase: null,
  admins: ['joellpethers@gmail.com'], // en minúsculas; si cambia, cambiarlo también en firestore.rules
};
