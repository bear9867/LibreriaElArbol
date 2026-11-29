import { Component } from "react";
import { Link } from "react-router-dom";
import Libro from "./libro";
import FormLibro from "./FormLibro";
import Carrito from "../Carro/carrito";
import { Row, Col, Button, Alert, Spinner, Form, Modal } from "react-bootstrap";
import { IconoArbol, IconoBuscar } from "../Iconos/Iconos";
import {
  guardarLibro,
  escucharLibros,
  editarLibro,
  eliminarLibro,
} from "../../Servicios/servLibro";
import { esAdministrador } from "../../Servicios/servRoles";

class GestorLibros extends Component {
  constructor(props) {
    super(props);

    this.state = {
      librosFirebase: [],
      carrito: [],

      mostrarFormulario: false,
      cargando: true,

      // Errores de operaciones administrativas
      error: "",

      // Errores de consulta del catalogo
      errorCatalogo: "",
      busqueda: "",
      categoriaFiltro: "Todas",

      // Edicion
      libroAEditar: null,
      guardandoLibro: false,

      // Eliminacion
      libroAEliminar: null,
      eliminando: false,

      // Mensajes
      mensaje: "",
      advertencia: "",

      // Autenticacion del carrito
      mostrarModalLogin: false,
    };
  }

  // Ciclo de vida y sincronizacion del catalogo con Firebase.
  componentDidMount() {
    this.detenerLibros = escucharLibros(
      (libros) => {
        this.setState((anterior) => {
          const catalogo = libros;

          // Sincroniza precios y disponibilidad conservando las cantidades.
          const carritoActualizado = anterior.carrito
            .map((item) => {
              const libroActual = catalogo.find(
                (libro) => libro.id === item.id,
              );

              return libroActual
                ? { ...libroActual, cantidad: item.cantidad }
                : null;
            })
            .filter(Boolean);

          // Restablece el filtro si la categoria seleccionada deja de existir.
          const categoriaDisponible =
            anterior.categoriaFiltro === "Todas" ||
            catalogo.some(
              (libro) => libro.categoria === anterior.categoriaFiltro,
            );

          return {
            librosFirebase: libros,
            carrito: carritoActualizado,

            categoriaFiltro: categoriaDisponible
              ? anterior.categoriaFiltro
              : "Todas",

            cargando: false,
            errorCatalogo: "",
          };
        });
      },

      (error) => {
        this.setState({
          errorCatalogo: error.message,
          cargando: false,
        });
      },
    );
  }

  // Cancela la suscripcion a Firestore al desmontar el componente.
  componentWillUnmount() {
    this.detenerLibros?.();
    this.detenerLibros = null;
  }

  puedeAdministrar = () =>
    esAdministrador(this.props.usuario) &&
    !this.state.guardandoLibro &&
    !this.state.eliminando;

  // Muestra u oculta formulario
  alternarFormulario = () => {
    if (!this.puedeAdministrar()) return;

    this.setState((anterior) => ({
      mostrarFormulario: !anterior.mostrarFormulario,
      libroAEditar: null,
    }));
  };

  // Registrar libro
  agregarLibro = async (nuevoLibro, archivo = null) => {
    const usuario = this.props.usuario;

    if (!esAdministrador(usuario)) {
      throw new Error("No tienes permisos para registrar libros.");
    }

    this.setState({
      guardandoLibro: true,
      mensaje: "",
      advertencia: "",
    });

    try {
      await guardarLibro(nuevoLibro, usuario.uid, archivo);
    } finally {
      this.setState({
        guardandoLibro: false,
      });
    }
  };

  // Seleccion de libro para editar
  solicitarEdicion = (libro) => {
    if (!this.puedeAdministrar()) return;

    const libroFirebase = this.state.librosFirebase.find(
      (item) => item.id === libro.id,
    );

    if (!libroFirebase) return;

    this.setState(
      {
        libroAEditar: libroFirebase,
        mostrarFormulario: true,
        mensaje: "",
        advertencia: "",
        error: "",
      },
      () => {
        this.irA("formulario-libro");
      },
    );
  };

  // Cancelar Edicion
  cancelarEdicion = () => {
    if (this.state.guardandoLibro) return;

    this.setState({
      libroAEditar: null,
      mostrarFormulario: false,
    });
  };

  // Guardar actualizacion del libro
  guardarEdicion = async (datosActualizados, archivo = null) => {
    const usuario = this.props.usuario;
    const libro = this.state.libroAEditar;

    if (!esAdministrador(usuario) || !libro) {
      throw new Error("No tienes permisos para editar este libro.");
    }

    this.setState({
      guardandoLibro: true,
      mensaje: "",
      advertencia: "",
    });

    try {
      const resultado = await editarLibro(
        libro,
        datosActualizados,
        usuario.uid,
        archivo,
      );

      this.setState((anterior) => ({
        libroAEditar: null,
        mostrarFormulario: false,

        // Actualizar en conjunto articulos del carrito
        carrito: anterior.carrito.map((item) =>
          item.id === libro.id
            ? {
                ...item,
                ...resultado.cambios,
              }
            : item,
        ),

        mensaje: "Libro actualizado correctamente.",

        advertencia: resultado.advertencia || "",
      }));
    } finally {
      this.setState({
        guardandoLibro: false,
      });
    }
  };

  // Seleccion de libra para eliminar
  solicitarEliminacion = (libro) => {
    if (!this.puedeAdministrar()) return;

    const libroFirebase = this.state.librosFirebase.find(
      (item) => item.id === libro.id,
    );

    if (!libroFirebase) return;

    this.setState({
      libroAEliminar: libroFirebase,
      mensaje: "",
      advertencia: "",
      error: "",
    });
  };

  // Cancelar eliminacion
  cancelarEliminacion = () => {
    if (this.state.eliminando) return;

    this.setState({
      libroAEliminar: null,
    });
  };

  // Confirmacion de eliminado
  confirmarEliminacion = async () => {
    const usuario = this.props.usuario;
    const libro = this.state.libroAEliminar;

    if (!this.puedeAdministrar() || !libro) return;

    this.setState({
      eliminando: true,
      error: "",
    });

    try {
      const resultado = await eliminarLibro(libro, usuario.uid);

      this.setState((anterior) => ({
        libroAEliminar: null,

        libroAEditar:
          anterior.libroAEditar?.id === libro.id ? null : anterior.libroAEditar,

        mostrarFormulario:
          anterior.libroAEditar?.id === libro.id
            ? false
            : anterior.mostrarFormulario,

        // Retirar libro del carrito actual
        carrito: anterior.carrito.filter((item) => item.id !== libro.id),

        mensaje: `${libro.titulo} fue eliminado correctamente.`,

        advertencia: resultado.advertencia || "",
      }));
    } catch (error) {
      this.setState({
        libroAEliminar: null,
        error: error.message,
      });
    } finally {
      this.setState({
        eliminando: false,
      });
    }
  };

  // Agrega un libro al carrito o aumenta su cantidad si ya existe.
  agregarAlCarrito = (libro) => {
    const usuario = this.props.usuario;

    if (!usuario || usuario.isAnonymous) {
      this.setState({ mostrarModalLogin: true });
      return;
    }

    this.setState(({ carrito }) => ({
      carrito: carrito.some((item) => item.id === libro.id)
        ? carrito.map((item) =>
            item.id === libro.id
              ? { ...item, cantidad: item.cantidad + 1 }
              : item,
          )
        : [...carrito, { ...libro, cantidad: 1 }],
    }));
  };

  // Cierra la solicitud de inicio de sesión.
  cerrarModalLogin = () => this.setState({ mostrarModalLogin: false });

  // Reduce una unidad y retira el libro si su cantidad llega a cero.
  disminuirCantidad = (id) =>
    this.setState((anterior) => ({
      carrito: anterior.carrito
        .map((libro) =>
          libro.id === id ? { ...libro, cantidad: libro.cantidad - 1 } : libro,
        )
        .filter((libro) => libro.cantidad > 0),
    }));

  // Retira completamente un libro del carrito.
  eliminarDelCarrito = (id) =>
    this.setState((anterior) => ({
      carrito: anterior.carrito.filter((libro) => libro.id !== id),
    }));

  // Elimina todos los productos del carrito.
  vaciarCarrito = () => this.setState({ carrito: [] });

  // Actualiza el texto utilizado en la búsqueda local.
  buscarLibro = (texto) => this.setState({ busqueda: texto });

  // Cambia la categoría seleccionada del catálogo.
  filtrarCategoria = (categoria) =>
    this.setState({ categoriaFiltro: categoria });

  // Desplaza la vista hacia una sección de la página.
  irA = (seccion) =>
    document.getElementById(seccion)?.scrollIntoView({
      behavior: "smooth",
    });

  render() {
    const todosLosLibros = this.state.librosFirebase;

    const categorias = [
      "Todas",

      ...new Set(todosLosLibros.map((libro) => libro.categoria)),
    ];

    const busqueda = this.state.busqueda.trim().toLowerCase();

    const librosFiltrados = todosLosLibros.filter((libro) => {
      const coincideBusqueda =
        libro.titulo.toLowerCase().includes(busqueda) ||
        libro.autor.toLowerCase().includes(busqueda);

      const coincideCategoria =
        this.state.categoriaFiltro === "Todas" ||
        libro.categoria === this.state.categoriaFiltro;

      return coincideBusqueda && coincideCategoria;
    });

    const puedeRegistrar = esAdministrador(this.props.usuario);

    const ocupado = this.state.eliminando || this.state.guardandoLibro;

    return (
      <main className="contenido-libreria" id="inicio">
        {/* inicio */}
        <header className="hero-libreria">
          <span className="hero-etiqueta">LIBRERÍA EL ÁRBOL</span>

          <h1>Las grandes historias comienzan con una página.</h1>

          <p>
            Descubre nuevos mundos, cultiva tu imaginación y encuentra tu
            próxima lectura.
          </p>

          <Button
            variant="success"
            className="boton-explorar"
            onClick={() => this.irA("catalogo")}
          >
            Explorar catálogo
          </Button>
        </header>

        {/* seccion categorias */}
        <div className="categorias-rapidas">
          {categorias.map((categoria) => (
            <button
              key={categoria}
              className={
                "categoria-boton " +
                (this.state.categoriaFiltro === categoria ? "seleccionada" : "")
              }
              aria-pressed={this.state.categoriaFiltro === categoria}
              onClick={() => this.filtrarCategoria(categoria)}
            >
              {categoria}
            </button>
          ))}
        </div>

        {/* Catalogo */}
        <section id="catalogo">
          <div className="encabezado-catalogo">
            <div>
              <span className="subtitulo-libreria">NUESTRA COLECCIÓN</span>

              <h2>Descubre nuestros libros</h2>
            </div>

            {puedeRegistrar && (
              <Button
                variant="success"
                onClick={this.alternarFormulario}
                disabled={this.state.cargando || ocupado}
              >
                {this.state.mostrarFormulario
                  ? "Ocultar formulario"
                  : "+ Registrar libro"}
              </Button>
            )}
          </div>

          {/* Buscador */}
          <div className="contenedor-buscador">
            <div className="icono-busqueda">
              <IconoBuscar size={24} />
            </div>

            <Form.Control
              type="search"
              className="buscador-libros"
              placeholder="Buscar por título o autor..."
              aria-label="Buscar libros"
              value={this.state.busqueda}
              onChange={(e) => this.buscarLibro(e.target.value)}
            />
          </div>

          {/* Formulario */}
          {puedeRegistrar && this.state.mostrarFormulario && (
            <div className="mb-4" id="formulario-libro">
              <FormLibro
                key={this.state.libroAEditar?.id || "registro"}
                libroInicial={this.state.libroAEditar}
                onAgregarLibro={
                  this.state.libroAEditar
                    ? this.guardarEdicion
                    : this.agregarLibro
                }
                onCancelar={this.cancelarEdicion}
              />
            </div>
          )}

          {/* Estado de carga */}
          {this.state.cargando && (
            <div className="mb-3">
              <Spinner animation="border" size="sm" />

              <span className="ms-2">Cargando libros...</span>
            </div>
          )}

          {/* Mensajes */}
          {this.state.errorCatalogo && (
            <Alert variant="danger">
              No fue posible cargar el catálogo. Comprueba tu conexión a
              Internet.
              <div className="small mt-2">{this.state.errorCatalogo}</div>
            </Alert>
          )}

          {this.state.error && (
            <Alert
              variant="danger"
              dismissible
              onClose={() => this.setState({ error: "" })}
            >
              {this.state.error}
            </Alert>
          )}

          {this.state.mensaje && (
            <Alert
              variant="success"
              dismissible
              onClose={() => this.setState({ mensaje: "" })}
            >
              {this.state.mensaje}
            </Alert>
          )}

          {this.state.advertencia && (
            <Alert
              variant="warning"
              dismissible
              onClose={() => this.setState({ advertencia: "" })}
            >
              {this.state.advertencia}
            </Alert>
          )}

          {!this.state.cargando && !this.state.errorCatalogo && (
            <p className="resultado-busqueda">
              {librosFiltrados.length} libros encontrados
            </p>
          )}

          {/*Libros */}

          {this.state.cargando ||
          this.state.errorCatalogo ? null : librosFiltrados.length === 0 ? (
            <Alert variant="secondary">No se encontraron libros.</Alert>
          ) : (
            <Row className="g-4">
              {librosFiltrados.map((libro) => {
                const administrable =
                  puedeRegistrar &&
                  typeof libro.id === "string" &&
                  libro.usuarioId === this.props.usuario?.uid;

                return (
                  <Col key={libro.id} xs={12} sm={6} lg={4} xl={3}>
                    <Libro
                      libro={libro}
                      onAgregar={this.agregarAlCarrito}
                      puedeEditar={administrable}
                      puedeEliminar={administrable}
                      onEditar={this.solicitarEdicion}
                      onEliminar={this.solicitarEliminacion}
                      ocupado={ocupado}
                    />
                  </Col>
                );
              })}
            </Row>
          )}
        </section>

        {/* Carrito*/}
        <section id="carrito" className="zona-carrito">
          <Carrito
            carrito={this.state.carrito}
            onAgregar={this.agregarAlCarrito}
            onDisminuir={this.disminuirCantidad}
            onEliminar={this.eliminarDelCarrito}
            onVaciar={this.vaciarCarrito}
          />
        </section>

        {/* Pie */}
        <footer className="pie-libreria">
          <div className="logo-footer">
            <IconoArbol size={48} />
          </div>

          <h5>Librería El Árbol</h5>

          <p>Cada libro, una raíz. Cada historia, un mundo.</p>

          <small>Proyecto académico — Programación de Componentes</small>
        </footer>

        {/* Modal de autenticacion*/}
        <Modal
          show={this.state.mostrarModalLogin}
          onHide={this.cerrarModalLogin}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Inicia sesión para continuar</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <p>
              Para agregar libros a tu carrito de compras, debes iniciar sesión
              con tu cuenta.
            </p>

            <p className="text-secondary mb-0">
              Si todavía no tienes una cuenta, puedes registrarte gratis.
            </p>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="outline-secondary" onClick={this.cerrarModalLogin}>
              Continuar explorando
            </Button>

            <Button
              as={Link}
              to="/registro"
              variant="outline-success"
              onClick={this.cerrarModalLogin}
            >
              Crear cuenta
            </Button>

            <Button
              as={Link}
              to="/login"
              variant="success"
              onClick={this.cerrarModalLogin}
            >
              Iniciar sesión
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Confirmacion de eliminacion */}
        <Modal
          show={Boolean(this.state.libroAEliminar)}
          onHide={this.cancelarEliminacion}
          centered
          backdrop={this.state.eliminando ? "static" : true}
          keyboard={!this.state.eliminando}
          className="modal-eliminar"
        >
          <Modal.Header closeButton={!this.state.eliminando}>
            <Modal.Title>Eliminar libro</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <p>¿Estás seguro de que deseas eliminar el siguiente libro?</p>

            <h5 className="libro-eliminacion">
              {this.state.libroAEliminar?.titulo}
            </h5>

            <p className="text-secondary mb-0">
              Esta acción no puede deshacerse.
            </p>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="outline-secondary"
              onClick={this.cancelarEliminacion}
              disabled={this.state.eliminando}
            >
              Cancelar
            </Button>

            <Button
              variant="danger"
              onClick={this.confirmarEliminacion}
              disabled={this.state.eliminando}
            >
              {this.state.eliminando ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Eliminando...
                </>
              ) : (
                "Eliminar definitivamente"
              )}
            </Button>
          </Modal.Footer>
        </Modal>
      </main>
    );
  }
}

export default GestorLibros;
