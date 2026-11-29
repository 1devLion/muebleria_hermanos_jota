// Carga backend/.env antes de leer process.env.
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const logger = require("./middlewares/logger");
const errorHandler = require("./middlewares/errorHandler");
const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3001;

// Se puede cambiar este origen con CLIENT_ORIGIN.
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(logger);
app.use(express.json());
app.use(cors({ origin: CLIENT_ORIGIN }));

app.get("/", (req, res) => {
  res.json({ mensaje: "Bienvenido al servidor de Mueblería Hermanos Jota" });
});

const authRouter = require("./routes/auth.routes");
const productosRouter = require("./routes/products.routes");
const pedidosRouter = require("./routes/orders.routes");

app.use("/api/auth", authRouter);
app.use("/api/productos", productosRouter);
app.use("/api/pedidos", pedidosRouter);

// Las rutas desconocidas responden con un 404 en JSON.
app.use((req, res) => {
  res.status(404).json({
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// El manejador de errores va al final de la cadena de middlewares.
app.use(errorHandler);

// El servidor empieza a escuchar cuando se conecta a la base.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo exitosamente en el puerto ${PORT}`);
  });
});
