# Librería El Árbol

Proyecto desarrollado como entrega de examen final de la asignatura Programación de Componentes.

Descripción
Aplicación web y móvil de una librería digital que permite consultar libros, buscar por título y autor,
filtrar por categorías, gestionar un carrito de compras y administrar el catálogo mediante Firebase.

Enlaces del proyecto

- GitHub:https://github.com/bear9867/LibreriaElArbol
- Netlify:https://libreriaelarbol.netlify.app/
- APK Android:\*\* incluido en los archivos de entrega.

# Perfiles de usuario

- Visitante: consulta y búsqueda de libros.
- Usuario registrado: gestión del carrito de compras.
- Administrador:solo hay uno y este realiza registros, ediciones y eliminaciones de libros y portadas
  (mail: t71068513@gmail.com - contrasenia :yAcqN64wCFQYraN).

Las operaciones administrativas están restringidas mediante reglas de seguridad de Firebase.

# Estructura del proyecto

- Componentes: catálogo, formulario, libros, carrito e iconos.
- Paginas: interfaz de autenticación.
- Servicios: conexión con Firebase y operaciones de almacenamiento.
- App.jsx: navegación y administración de sesión.
- index.css: estilos generales y diseño responsivo.

# Ejecución local

    git clone https://github.com/bear9867/LibreriaElArbol.git
    cd LibreriaElArbol
    npm install
    npm run dev

Para ejecutar localmente, se requiere configurar las variables de Firebase en el archivo .env.local.

Para generar la versión de producción:
npm run build
