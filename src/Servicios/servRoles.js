export const UID_ADMIN = "i9pwZfxdzKbL1573m9N4O6CJv1A3";

//verificacion de si usuario es admin
export function esAdministrador(usuario) {
  return Boolean(usuario && !usuario.isAnonymous && usuario.uid === UID_ADMIN);
}
