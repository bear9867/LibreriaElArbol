import { useState, useEffect } from "react";
import {
  Container,
  Navbar,
  Nav,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";

import {
  HashRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./Servicios/Firebase";
import { esAdministrador } from "./Servicios/servRoles";
import { cerrarSesion } from "./Servicios/servPagInicio";

import GestorLibros from "./Componentes/Libros/gestorLibros";
import AuthPage from "./Paginas/PaginaInicio";

import { IconoArbol, IconoCarrito } from "./Componentes/Iconos/Iconos";

// Componente principal que administra la navegación y la sesión del usuario.
function Libreria() {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Actualizar estado del usuario
  function actualizarUsuario(usuarioActual) {
    setUsuario(
      usuarioActual
        ? {
            uid: usuarioActual.uid,
            email: usuarioActual.email,
            isAnonymous: usuarioActual.isAnonymous,
          }
        : null,
    );
    setCargando(false);
  }

  // Observa los cambios de autenticación y cancela la suscripción al desmontarse.
  useEffect(() => {
    const detener = onAuthStateChanged(auth, actualizarUsuario);

    return () => detener();
  }, []);

  // Distingue usuarios registrados de visitantes y cuentas anónimas.
  const autenticado = Boolean(usuario && !usuario.isAnonymous);
  const administrador = esAdministrador(usuario);

  // Desplazarse al catálogo o carrito
  function irA(seccion) {
    if (location.pathname === "/") {
      document.getElementById(seccion)?.scrollIntoView({
        behavior: "smooth",
      });
    } else {
      navigate("/", {
        state: { seccion },
      });
    }
  }

  // Desplazarse después de cambiar de ruta
  useEffect(() => {
    if (!cargando && location.pathname === "/" && location.state?.seccion) {
      document.getElementById(location.state.seccion)?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [location, cargando]);

  // Recibir usuario desde AuthPage
  function alAutenticar(usuarioActual) {
    actualizarUsuario(usuarioActual);

    navigate("/", { replace: true });
  }

  // Cerrar sesión
  async function salir() {
    try {
      setError("");

      await cerrarSesion();

      navigate("/", { replace: true });
    } catch {
      setError("No fue posible cerrar la sesión.");
    }
  }

  if (cargando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />

        <p className="mt-3">Cargando Librería El Árbol...</p>
      </Container>
    );
  }

  return (
    <>
      {/* navegacion */}

      <Navbar
        expand="lg"
        className="navbar-libreria"
        sticky="top"
        collapseOnSelect
      >
        <Container fluid className="px-4">
          <Navbar.Brand
            as="button"
            className="marca-libreria"
            onClick={() => irA("inicio")}
          >
            <IconoArbol size={32} />

            <span>Librería El Árbol</span>
          </Navbar.Brand>

          <Navbar.Toggle aria-label="Abrir menú" />

          <Navbar.Collapse>
            <Nav className="ms-auto align-items-lg-center gap-3">
              <Nav.Link eventKey="inicio" onClick={() => irA("inicio")}>
                Inicio
              </Nav.Link>

              <Nav.Link eventKey="catalogo" onClick={() => irA("catalogo")}>
                Catálogo
              </Nav.Link>

              {autenticado ? (
                <>
                  <Navbar.Text className="usuario-navbar">
                    {usuario.email}

                    {administrador && (
                      <span className="etiqueta-admin">Administrador</span>
                    )}
                  </Navbar.Text>

                  <Button
                    variant="outline-secondary"
                    className="boton-cerrar-sesion"
                    onClick={salir}
                  >
                    Cerrar sesión
                  </Button>
                </>
              ) : (
                <>
                  <Nav.Link as={Link} to="/login">
                    Iniciar sesión
                  </Nav.Link>

                  <Nav.Link as={Link} to="/registro">
                    Registrarse
                  </Nav.Link>
                </>
              )}

              <Button
                variant="success"
                className="boton-carrito"
                onClick={() => irA("carrito")}
              >
                <IconoCarrito size={22} />

                <span>Carrito</span>
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {error && (
        <Container className="mt-3">
          <Alert variant="danger">{error}</Alert>
        </Container>
      )}

      {/* rutas */}

      <Routes>
        <Route
          path="/"
          element={
            <GestorLibros
              key={
                usuario ? `${usuario.uid}-${usuario.isAnonymous}` : "visitante"
              }
              usuario={usuario}
            />
          }
        />

        <Route
          path="/login"
          element={
            autenticado ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage
                key="login"
                registro={false}
                onAutenticado={alAutenticar}
              />
            )
          }
        />

        <Route
          path="/registro"
          element={
            autenticado ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage
                key="registro"
                registro={true}
                onAutenticado={alAutenticar}
              />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

// Utiliza HashRouter para mantener compatibilidad con la web y Cordova.
export default function App() {
  return (
    <HashRouter>
      <Libreria />
    </HashRouter>
  );
}
