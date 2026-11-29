import { db } from "./Firebase";
import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  runTransaction,
} from "firebase/firestore";

import { UID_ADMIN } from "./servRoles";

import { subirPortada, eliminarPortada } from "./servStorage";

// Validar admin
function validarAdministrador(usuarioId) {
  if (usuarioId !== UID_ADMIN) {
    throw new Error("No tienes permisos administrativos.");
  }
}

// Validar libro firestore
function validarLibroRegistrado(libro) {
  if (
    typeof libro.id !== "string" ||
    !libro.id ||
    libro.id.includes("/") ||
    libro.usuarioId !== UID_ADMIN
  ) {
    throw new Error("Este libro no puede ser modificado.");
  }
}

// Limpiar portada
async function limpiarPortada(usuarioId, portadaId) {
  try {
    await eliminarPortada(usuarioId, portadaId);

    return null;
  } catch (error) {
    if (error.code === "storage/object-not-found") {
      return null;
    }

    console.error("Error de limpieza:", {
      portadaId,
      error,
    });

    return "No se pudo eliminar una portada de Storage.";
  }
}

// registrar libro
export async function guardarLibro(libro, usuarioId, archivo = null) {
  validarAdministrador(usuarioId);

  const documento = doc(collection(db, "libros"));

  let portadaUrl = "";
  let portadaSubida = false;

  try {
    if (archivo) {
      portadaUrl = await subirPortada(archivo, usuarioId, documento.id, () => {
        portadaSubida = true;
      });
    }

    await setDoc(documento, {
      titulo: libro.titulo,
      autor: libro.autor,
      categoria: libro.categoria,
      precio: libro.precio,
      portadaUrl,
      usuarioId,
      creadoEn: serverTimestamp(),
    });

    return documento.id;
  } catch (error) {
    console.error("Error al registrar:", error);

    if (portadaSubida) {
      await limpiarPortada(usuarioId, documento.id);
    }

    throw error;
  }
}

// leer libros
export function escucharLibros(callback, onError) {
  const consulta = query(
    collection(db, "libros"),
    where("usuarioId", "==", UID_ADMIN),
    limit(50),
  );

  return onSnapshot(
    consulta,

    (snapshot) => {
      const libros = snapshot.docs.map((documento) => ({
        ...documento.data(),
        id: documento.id,
      }));

      callback(libros);
    },

    onError,
  );
}

// edicion de libros
export async function editarLibro(
  libroOriginal,
  datosActualizados,
  usuarioId,
  archivo = null,
) {
  validarAdministrador(usuarioId);
  validarLibroRegistrado(libroOriginal);

  const referencia = doc(db, "libros", libroOriginal.id);

  const cambios = {
    titulo: datosActualizados.titulo,
    autor: datosActualizados.autor,
    categoria: datosActualizados.categoria,
    precio: datosActualizados.precio,
  };

  let nuevaPortadaId = null;
  let portadaSubida = false;
  let portadaAnterior;

  try {
    // Si se selecciona otra imagen
    if (archivo) {
      const identificador = doc(collection(db, "libros")).id;

      nuevaPortadaId = `${libroOriginal.id}_${identificador}`;

      cambios.portadaUrl = await subirPortada(
        archivo,
        usuarioId,
        nuevaPortadaId,
        () => {
          portadaSubida = true;
        },
      );

      cambios.portadaId = nuevaPortadaId;
    }

    // Actualizar el documento existente
    portadaAnterior = await runTransaction(db, async (transaccion) => {
      const snapshot = await transaccion.get(referencia);

      if (!snapshot.exists()) {
        throw new Error("El libro ya no existe.");
      }

      const datosAnteriores = snapshot.data();

      if (datosAnteriores.usuarioId !== usuarioId) {
        throw new Error("Operación no autorizada.");
      }

      transaccion.update(referencia, cambios);

      // Obtener identificador de la portada anterior
      return datosAnteriores.portadaUrl
        ? datosAnteriores.portadaId || libroOriginal.id
        : null;
    });
  } catch (error) {
    console.error("Error al editar:", error);

    if (portadaSubida) {
      await limpiarPortada(usuarioId, nuevaPortadaId);
    }

    throw error;
  }

  // Eliminar imagen anterior solo después de actualizar
  let advertencia = null;

  if (nuevaPortadaId && portadaAnterior && portadaAnterior !== nuevaPortadaId) {
    advertencia = await limpiarPortada(usuarioId, portadaAnterior);
  }

  return { cambios, advertencia };
}

// Eeliminar libro

export async function eliminarLibro(libro, usuarioId) {
  validarAdministrador(usuarioId);
  validarLibroRegistrado(libro);

  const referencia = doc(db, "libros", libro.id);

  // Obtener los datos actuales y eliminar el documento
  const portadaId = await runTransaction(db, async (transaccion) => {
    const snapshot = await transaccion.get(referencia);

    if (!snapshot.exists()) {
      throw new Error("El libro ya fue eliminado.");
    }

    const datos = snapshot.data();

    if (datos.usuarioId !== usuarioId) {
      throw new Error("Operación no autorizada.");
    }

    transaccion.delete(referencia);

    return datos.portadaUrl ? datos.portadaId || libro.id : null;
  });

  // Elimina la portada después de confirmar la eliminacion del documento.
  const advertencia = portadaId
    ? await limpiarPortada(usuarioId, portadaId)
    : null;

  return { advertencia };
}
