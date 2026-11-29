import { Card, Button, ButtonGroup, ListGroup, Alert } from "react-bootstrap";
import { IconoCarrito } from "../Iconos/Iconos";
export default function Carrito({
  carrito,
  onAgregar,
  onDisminuir,
  onEliminar,
  onVaciar,
}) {
  const total = carrito.reduce(
    (acumulador, libro) => acumulador + libro.precio * libro.cantidad,
    0,
  );

  const cantidadTotal = carrito.reduce(
    (acumulador, libro) => acumulador + libro.cantidad,
    0,
  );

  return (
    <Card>
      <Card.Header className="bg-dark text-white encabezado-carrito">
        <IconoCarrito size={26} />

        <span>Carrito de compras ({cantidadTotal})</span>
      </Card.Header>

      <Card.Body>
        {carrito.length === 0 ? (
          <Alert variant="secondary" className="mb-0">
            El carrito está vacío.
          </Alert>
        ) : (
          <>
            <ListGroup variant="flush">
              {carrito.map((libro) => (
                <ListGroup.Item key={libro.id}>
                  <h5>{libro.titulo}</h5>

                  <p className="text-secondary">
                    Precio unitario: ${libro.precio.toLocaleString("es-CL")}
                  </p>

                  <ButtonGroup>
                    <Button
                      variant="outline-secondary"
                      onClick={() => onDisminuir(libro.id)}
                    >
                      −
                    </Button>

                    <span className="px-3 d-flex align-items-center">
                      {libro.cantidad}
                    </span>

                    <Button
                      variant="outline-secondary"
                      onClick={() => onAgregar(libro)}
                    >
                      +
                    </Button>
                  </ButtonGroup>

                  <p className="mt-3 fw-bold">
                    Subtotal: $
                    {(libro.precio * libro.cantidad).toLocaleString("es-CL")}
                  </p>

                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => onEliminar(libro.id)}
                  >
                    Eliminar libro
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>

            <hr />

            <h4>Total: ${total.toLocaleString("es-CL")}</h4>

            <Button variant="danger" className="w-100 mt-2" onClick={onVaciar}>
              Vaciar carrito
            </Button>
          </>
        )}
      </Card.Body>
    </Card>
  );
}
