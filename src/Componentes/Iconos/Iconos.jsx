// Componente base que centraliza los atributos de los iconos SVG.
function IconoBase({ size, children }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

// Icono de identidad visual de la librería.
export function IconoArbol({ size = 32 }) {
  return (
    <IconoBase size={size}>
      <path d="M12 22v-5" />
      <path d="M9 17H7a4 4 0 0 1-1-7.87 6 6 0 1 1 12 0 A4 4 0 0 1 17 17h-2Z" />
    </IconoBase>
  );
}

// Icono utilizado en los botones y sección del carrito.
export function IconoCarrito({ size = 24 }) {
  return (
    <IconoBase size={size}>
      <path d="M3 3h2l3 13h11l3-10H6" />
      <circle cx="9" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
    </IconoBase>
  );
}

// Icono del buscador del catálogo.
export function IconoBuscar({ size = 24 }) {
  return (
    <IconoBase size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </IconoBase>
  );
}

// Icono de edición de libros.
export function IconoEditar({ size = 24 }) {
  return (
    <IconoBase size={size}>
      <path d="m16 3 5 5" />
      <path d="M21 8 8 21l-5 1 1-5L17 4" />
    </IconoBase>
  );
}

// Icono de eliminación de libros.
export function IconoEliminar({ size = 24 }) {
  return (
    <IconoBase size={size}>
      <path d="M3 6h18" />
      <path d="M5 6v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6" />
      <path d="M8 6V3h8v3" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </IconoBase>
  );
}
