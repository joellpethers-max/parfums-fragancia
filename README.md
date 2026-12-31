# Parfums Fragancia

Tienda de perfumes en línea para Paraguay. Página estática (sin compilar), con Firebase para los datos y el ingreso del administrador.

## Estado
Con `firebase: null` en `js/config.js`, la página muestra que la colección está en preparación y el botón de WhatsApp. No muestra productos ni precios, no acepta pedidos y no abre el panel. Con Firebase conectado y sin perfumes a la venta se ve el mismo aviso, y el panel ya se puede usar.

## Puesta en línea
En GitHub: Settings, Pages, "Deploy from a branch", rama `main`, carpeta `/ (root)`.

## Conectar Firebase
1. En https://console.firebase.google.com crear un proyecto propio de esta tienda.
2. Authentication: activar **Google**. En "Dominios autorizados" agregar `joellpethers-max.github.io`.
3. Firestore Database: crear la base en modo producción. En **Reglas**, pegar `firestore.rules` y publicar.
4. Configuración del proyecto, "Tus apps", Web: copiar los datos en `js/config.js` (reemplazan `null`).
5. Entrar con "Administrador", al pie de la página, y completar "Pagos y envíos".

El correo del administrador está en `js/config.js` y en `firestore.rules`. El que protege de verdad es el de las reglas.

## Cómo funciona
- El cliente calcula el total en su navegador; el panel lo recalcula y avisa si no coincide.
- El comprobante es obligatorio: también lo exigen las reglas. La página no verifica que el dinero haya llegado.
- Seguimiento: `#seguimiento-CODIGO` muestra estado, productos y notas, sin datos personales ni montos.
- Las fotos se achican, se recortan en el navegador y se guardan en Firestore.
- Diseñadores: la lista `ORDEN` de `js/marcas.js` decide qué casas van arriba.
- Fotos de ingredientes: licencias en `img/notas/creditos.html`.

## Pruebas
Los datos inventados de `pruebas/ejemplo.js` se cargan solamente en `localhost` y con `demo: true`; la página publicada nunca los usa. Hace falta Playwright instalado. En `pruebas/`: `npm install --legacy-peer-deps`. Después, desde la raíz:
- `python3 -m http.server 8123`
- `pruebas/node_modules/.bin/firebase emulators:start --project demo-parfums --only auth,firestore` (necesita Java)
- `node pruebas/vacia.mjs`: la página tal como se publica
- `node pruebas/reglas.mjs`, `node pruebas/compra.mjs demo`, `node pruebas/compra.mjs fb`, y las demás de la carpeta

`npm run firebase` y `npm run three` vuelven a generar las librerías de `lib/`.
