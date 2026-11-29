import { useState, useRef } from "react";
import SimpleReactValidator from "simple-react-validator";

import { Form, Button, Card, Alert, Row, Col } from "react-bootstrap";

import { validarPortada } from "../../Servicios/servStorage";

export default function FormLibro({
  onAgregarLibro,
  libroInicial = null,
  onCancelar,
}) {
  const editando = Boolean(libroInicial);

  // Precargar datos cuando se está editando
  const [titulo, setTitulo] = useState(libroInicial?.titulo || "");

  const [autor, setAutor] = useState(libroInicial?.autor || "");

  const [categoria, setCategoria] = useState(libroInicial?.categoria || "");

  const [precio, setPrecio] = useState(String(libroInicial?.precio ?? ""));

  const [archivo, setArchivo] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const referenciaArchivo = useRef(null);

  const [, forzarRender] = useState(0);

  const [validador] = useState(
    () =>
      new SimpleReactValidator({
        messages: {
          required: "Este campo es obligatorio.",
          min: "El valor ingresado es demasiado pequeño.",
          max: "El valor supera el máximo permitido.",
          integer: "Debe ingresar un número entero.",
        },

        className: "text-danger small mt-1",
      }),
  );

  // Seleccionar portada
  function seleccionarArchivo(e) {
    const imagen = e.target.files?.[0] || null;

    setArchivo(imagen);
    setError("");
    setExito("");

    try {
      validarPortada(imagen);
    } catch (error) {
      setError(error.message);
    }
  }

  // Limpiar formulario
  function limpiarFormulario() {
    setTitulo("");
    setAutor("");
    setCategoria("");
    setPrecio("");
    setArchivo(null);

    if (referenciaArchivo.current) {
      referenciaArchivo.current.value = "";
    }

    validador.hideMessages();
  }

  // Registrar o editar libro
  async function enviarFormulario(e) {
    e.preventDefault();

    if (guardando) return;

    setError("");
    setExito("");

    if (!validador.allValid()) {
      validador.showMessages();

      forzarRender((anterior) => anterior + 1);

      return;
    }

    const datosLibro = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      categoria,
      precio: Number(precio),
    };

    try {
      validarPortada(archivo);

      setGuardando(true);

      await onAgregarLibro(datosLibro, archivo);

      if (!editando) {
        limpiarFormulario();

        setExito("Libro registrado correctamente.");
      }
    } catch (error) {
      setError(error.message || "No fue posible guardar el libro.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Card className="shadow-sm formulario-libro">
      <Card.Header className="bg-dark text-white">
        {editando ? "Editar libro" : "Registrar nuevo libro"}
      </Card.Header>

      <Card.Body>
        <Form onSubmit={enviarFormulario} noValidate>
          <fieldset disabled={guardando}>
            <Row className="g-3">
              {/* Titulo */}
              <Col xs={12} md={6}>
                <Form.Group controlId="titulo">
                  <Form.Label>Título</Form.Label>

                  <Form.Control
                    type="text"
                    placeholder="Título del libro"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                  />

                  {validador.message(
                    "titulo",
                    titulo.trim(),
                    "required|min:2|max:150",
                  )}
                </Form.Group>
              </Col>

              {/* Autor */}
              <Col xs={12} md={6}>
                <Form.Group controlId="autor">
                  <Form.Label>Autor</Form.Label>

                  <Form.Control
                    type="text"
                    placeholder="Nombre del autor"
                    value={autor}
                    onChange={(e) => setAutor(e.target.value)}
                  />

                  {validador.message(
                    "autor",
                    autor.trim(),
                    "required|min:2|max:100",
                  )}
                </Form.Group>
              </Col>

              {/* Categoria */}
              <Col xs={12} md={6}>
                <Form.Group controlId="categoria">
                  <Form.Label>Categoría</Form.Label>

                  <Form.Select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                  >
                    <option value="">Seleccionar categoría</option>

                    {[
                      "Fantasía",
                      "Fantasía romántica",
                      "Romance",
                      "Terror y suspenso",
                      "Ciencia ficción",
                      "Literatura",
                      "Otros",
                    ].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </Form.Select>

                  {validador.message("categoria", categoria, "required")}
                </Form.Group>
              </Col>

              {/* $ */}
              <Col xs={12} md={6}>
                <Form.Group controlId="precio">
                  <Form.Label>Precio (CLP)</Form.Label>

                  <Form.Control
                    type="number"
                    min="1"
                    step="1"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                  />

                  {validador.message(
                    "precio",
                    precio,
                    "required|integer|min:1,num|max:9999999,num",
                  )}
                </Form.Group>
              </Col>

              {/* portada actual */}
              {editando && libroInicial?.portadaUrl && (
                <Col xs={12}>
                  <div className="portada-actual-edicion">
                    <img
                      src={libroInicial.portadaUrl}
                      alt="Portada actual del libro"
                    />

                    <div>
                      <strong>Portada actual</strong>

                      <p className="text-secondary mb-0">
                        Se conservará si no seleccionas una imagen nueva.
                      </p>
                    </div>
                  </div>
                </Col>
              )}

              {/* Seleccion de portada */}
              <Col xs={12}>
                <Form.Group controlId="portada">
                  <Form.Label>
                    {editando
                      ? "Nueva portada (opcional)"
                      : "Portada del libro (opcional)"}
                  </Form.Label>

                  <Form.Control
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    ref={referenciaArchivo}
                    onChange={seleccionarArchivo}
                  />

                  <Form.Text className="text-secondary">
                    JPG, PNG o WEBP. Máximo 500 KiB.
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            {/* btn formulario */}
            <div className="d-flex gap-2 mt-4 flex-wrap">
              <Button type="submit" variant="success">
                {guardando
                  ? "Guardando..."
                  : editando
                    ? "Guardar cambios"
                    : "Registrar libro"}
              </Button>

              {editando && (
                <Button
                  type="button"
                  variant="outline-secondary"
                  onClick={onCancelar}
                >
                  Cancelar edición
                </Button>
              )}
            </div>
          </fieldset>

          {/* Mensajes */}
          {error && (
            <Alert variant="danger" className="mt-3">
              {error}
            </Alert>
          )}

          {exito && (
            <Alert variant="success" className="mt-3">
              {exito}
            </Alert>
          )}
        </Form>
      </Card.Body>
    </Card>
  );
}
