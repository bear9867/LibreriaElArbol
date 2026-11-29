import { Card, Button } from "react-bootstrap";

import { IconoCarrito, IconoEditar, IconoEliminar } from "../Iconos/Iconos";

export default function Libro({
  libro,
  onAgregar,

  puedeEditar = false,
  puedeEliminar = false,

  onEditar,
  onEliminar,

  ocupado = false,
}) {
  const colores = {
    Fantasía: "#35463b",
    "Fantasía romántica": "#865d35",
    "Terror y suspenso": "#453b3b",
    Romance: "#92636b",
    "Ciencia ficción": "#39474f",
    Literatura: "#887354",
    Otros: "#695649",
  };

  return (
    <Card className="tarjeta-libro h-100">
      {/* Portada */}
      {libro.portadaUrl ? (
        <div className="contenedor-portada-real">
          <Card.Img
            src={libro.portadaUrl}
            alt={`Portada de ${libro.titulo}`}
            className="portada-real"
            loading="lazy"
          />
        </div>
      ) : (
        <div
          className="portada-libro"
          style={{
            backgroundColor: colores[libro.categoria] || "#695649",
          }}
        >
          <span className="portada-autor">{libro.autor}</span>

          <h3>{libro.titulo}</h3>

          <div className="adorno-portada">◆</div>

          <small>{libro.categoria}</small>
        </div>
      )}

      {/* Informacion del libro */}
      <Card.Body className="d-flex flex-column">
        <span className="categoria-libro">{libro.categoria}</span>

        <Card.Title className="mt-2">{libro.titulo}</Card.Title>

        <Card.Text className="autor-libro">{libro.autor}</Card.Text>

        <div className="mt-auto">
          <h5 className="precio-libro">
            ${libro.precio.toLocaleString("es-CL")}
          </h5>

          {/* Agregar al carro */}
          <Button
            variant="success"
            className="w-100 boton-carrito"
            onClick={() => onAgregar(libro)}
          >
            <IconoCarrito size={20} />

            <span>Agregar al carrito</span>
          </Button>

          {/* btn de admin */}

          {(puedeEditar || puedeEliminar) && (
            <div className="acciones-administrador">
              {puedeEditar && (
                <Button
                  variant="outline-secondary"
                  className="boton-editar-libro"
                  onClick={() => onEditar(libro)}
                  disabled={ocupado}
                >
                  <IconoEditar size={18} />

                  <span>Editar</span>
                </Button>
              )}

              {puedeEliminar && (
                <Button
                  variant="outline-danger"
                  className="boton-eliminar-libro"
                  onClick={() => onEliminar(libro)}
                  disabled={ocupado}
                >
                  <IconoEliminar size={18} />

                  <span>Eliminar</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
