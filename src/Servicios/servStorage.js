import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

import { UID_ADMIN } from "./servRoles";

const FORMATOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

const TAMANO_MAXIMO = 500 * 1024;

// Validar formato y tamaño
export function validarPortada(archivo) {
  if (!archivo) return;

  if (!FORMATOS_PERMITIDOS.includes(archivo.type)) {
    throw new Error("Solo se permiten imágenes JPG, PNG y WEBP.");
  }

  if (archivo.size === 0 || archivo.size > TAMANO_MAXIMO) {
    throw new Error("La imagen debe tener un tamaño máximo de 500 KiB.");
  }
}

// Subir portada
export async function subirPortada(
  archivo,
  usuarioId,
  portadaId,
  onSubida = () => {},
) {
  if (usuarioId !== UID_ADMIN) {
    throw new Error("Operación no autorizada.");
  }

  validarPortada(archivo);

  const referencia = ref(getStorage(), `portadas/${usuarioId}/${portadaId}`);

  await uploadBytes(referencia, archivo, {
    contentType: archivo.type,
  });

  // Confirmar que el archivo realmente se subió
  onSubida();

  return await getDownloadURL(referencia);
}

// Eliminar portada
export async function eliminarPortada(usuarioId, portadaId) {
  if (usuarioId !== UID_ADMIN) {
    throw new Error("Operación no autorizada.");
  }

  const referencia = ref(getStorage(), `portadas/${usuarioId}/${portadaId}`);

  await deleteObject(referencia);
}
