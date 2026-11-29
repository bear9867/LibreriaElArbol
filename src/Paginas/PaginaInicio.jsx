import { useState } from "react";
import { Link } from "react-router-dom";

import { Card, Form, Button, Alert } from "react-bootstrap";

import { IconoArbol } from "../Componentes/Iconos/Iconos";

import {
  registrarUsuario,
  iniciarSesion,
  recuperarPassword,
} from "../Servicios/servPagInicio";

export default function AuthPage({ registro, onAutenticado }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  // Procesar formulario
  async function enviarFormulario(e) {
    e.preventDefault();

    setError("");
    setMensaje("");

    if (registro && password !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      setCargando(true);

      let usuario;

      if (registro) {
        usuario = await registrarUsuario(email.trim(), password);
      } else {
        usuario = await iniciarSesion(email.trim(), password);
      }

      onAutenticado(usuario);
    } catch (error) {
      const errores = {
        "auth/email-already-in-use": "Este correo ya está registrado.",

        "auth/credential-already-in-use":
          "Este correo pertenece a otra cuenta.",

        "auth/invalid-email": "El correo electrónico no es válido.",

        "auth/invalid-credential": "Correo o contraseña incorrectos.",

        "auth/wrong-password": "Correo o contraseña incorrectos.",

        "auth/user-not-found": "Correo o contraseña incorrectos.",

        "auth/weak-password": "La contraseña no cumple los requisitos.",

        "auth/too-many-requests": "Demasiados intentos. Inténtalo más tarde.",

        "auth/network-request-failed": "Comprueba tu conexión a internet.",
      };

      setError(
        errores[error.code] ||
          `No fue posible completar la operación: ${error.code || "error desconocido"}`,
      );
    } finally {
      setCargando(false);
    }
  }

  // Recuperar contraseña
  async function enviarRecuperacion() {
    setError("");
    setMensaje("");

    if (!email.trim()) {
      setError("Ingresa tu correo electrónico.");
      return;
    }

    try {
      setCargando(true);

      await recuperarPassword(email.trim());

      setMensaje(
        "Si existe una cuenta asociada, recibirás un correo de recuperación.",
      );
    } catch {
      setError("No fue posible enviar la solicitud de recuperación.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="pagina-auth">
      <Card className="tarjeta-auth">
        <Card.Body>
          <div className="auth-encabezado">
            <div className="auth-logo">
              <IconoArbol size={52} />
            </div>

            <h2>{registro ? "Crea tu cuenta" : "Bienvenido nuevamente"}</h2>

            <p>
              {registro
                ? "Comienza una nueva historia."
                : "Inicia sesión en Librería El Árbol."}
            </p>
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          {mensaje && <Alert variant="success">{mensaje}</Alert>}

          <Form onSubmit={enviarFormulario}>
            <fieldset disabled={cargando}>
              <Form.Group controlId="email" className="mb-3">
                <Form.Label>Correo electrónico</Form.Label>

                <Form.Control
                  type="email"
                  placeholder="correo@ejemplo.cl"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Form.Group>

              <Form.Group controlId="password" className="mb-3">
                <Form.Label>Contraseña</Form.Label>

                <Form.Control
                  type="password"
                  placeholder="Ingresa tu contraseña"
                  autoComplete={registro ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={registro ? 6 : undefined}
                  required
                />
              </Form.Group>

              {registro && (
                <Form.Group controlId="confirmar" className="mb-3">
                  <Form.Label>Confirmar contraseña</Form.Label>

                  <Form.Control
                    type="password"
                    placeholder="Repite tu contraseña"
                    autoComplete="new-password"
                    value={confirmar}
                    onChange={(e) => setConfirmar(e.target.value)}
                    minLength={6}
                    required
                  />
                </Form.Group>
              )}

              <Button
                type="submit"
                variant="success"
                className="w-100 boton-auth"
              >
                {cargando
                  ? "Procesando..."
                  : registro
                    ? "Crear cuenta"
                    : "Iniciar sesión"}
              </Button>

              {!registro && (
                <Button
                  type="button"
                  variant="link"
                  className="w-100 enlace-auth"
                  onClick={enviarRecuperacion}
                >
                  ¿Olvidaste tu contraseña?
                </Button>
              )}
            </fieldset>
          </Form>

          <hr />

          <div className="auth-pie">
            {registro ? (
              <>
                <p>¿Ya tienes una cuenta?</p>

                <Link to="/login">Iniciar sesión</Link>
              </>
            ) : (
              <>
                <p>¿No tienes una cuenta?</p>

                <Link to="/registro">Regístrate aquí</Link>
              </>
            )}
          </div>
        </Card.Body>
      </Card>
    </main>
  );
}
