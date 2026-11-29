import { auth } from "./Firebase";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  EmailAuthProvider,
  linkWithCredential,
} from "firebase/auth";

// Registrar usuario
export async function registrarUsuario(email, password) {
  const usuarioActual = auth.currentUser;

  // Conservar los datos de la cuenta anónima
  if (usuarioActual?.isAnonymous) {
    const credencial = EmailAuthProvider.credential(email, password);

    const resultado = await linkWithCredential(usuarioActual, credencial);

    return resultado.user;
  }

  const resultado = await createUserWithEmailAndPassword(auth, email, password);

  return resultado.user;
}

// Iniciar sesión
export async function iniciarSesion(email, password) {
  const resultado = await signInWithEmailAndPassword(auth, email, password);

  return resultado.user;
}

// Cerrar sesión
export function cerrarSesion() {
  return signOut(auth);
}

// Recuperar contraseña
export function recuperarPassword(email) {
  return sendPasswordResetEmail(auth, email);
}
