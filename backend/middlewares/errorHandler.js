// Manejo centralizado de errores: siempre responde { mensaje }.
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // MongoDB usa el código 11000 cuando se viola un índice único, como el email.
  if (err.code === 11000 && (err.keyPattern?.email || err.keyValue?.email)) {
    return res.status(409).json({ mensaje: "El email ya está registrado." });
  }

  // El _id no tiene formato de ObjectId.
  if (err.name === "CastError") {
    return res.status(400).json({ mensaje: "El id no es válido." });
  }

  // Falló la validación del esquema, por ejemplo, porque falta el nombre.
  if (err.name === "ValidationError") {
    const mensaje = Object.values(err.errors)
      .map((error) => error.message)
      .join(". ");

    return res.status(400).json({ mensaje });
  }

  const status = err.status || 500;
  const mensaje = err.message || "Internal Server Error";

  return res.status(status).json({ mensaje });
};

module.exports = errorHandler;
