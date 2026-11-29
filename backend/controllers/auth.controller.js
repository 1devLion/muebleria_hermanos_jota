const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Datos del usuario que se devuelven al frontend (nunca el password).
const datosUsuario = (user) => ({
  _id: user._id,
  nombre: user.nombre,
  email: user.email,
  rol: user.rol,
});

// Firma el JWT con el id del usuario. El rol NO va en el token: el middleware
// vuelve a leer al usuario de la base, así un cambio de rol se aplica enseguida.
const generarToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("Falta la variable de entorno JWT_SECRET.");
  }
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// Evita que llegue un objeto como { "$ne": null } a una consulta de Mongo.
const esTexto = (valor) => typeof valor === "string";

const normalizarEmail = (email) => email.trim().toLowerCase();

// Registra un usuario nuevo y responde 201 con su token, así queda logueado.
// El rol nunca se toma del body: todo registro público es "cliente".
const register = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body ?? {};

    if (![nombre, email, password].every(esTexto)) {
      return res
        .status(400)
        .json({ mensaje: "Nombre, email y contraseña son obligatorios." });
    }

    const emailNormalizado = normalizarEmail(email);

    if (await User.exists({ email: emailNormalizado })) {
      return res.status(409).json({ mensaje: "El email ya está registrado." });
    }

    // El hash lo hace el hook pre("save") del modelo.
    const user = await User.create({
      nombre,
      email: emailNormalizado,
      password,
    });

    res.status(201).json({ token: generarToken(user), usuario: datosUsuario(user) });
  } catch (err) {
    next(err); // lo resuelve el errorHandler
  }
};

// Valida las credenciales y devuelve un JWT.
// Con email inexistente o contraseña incorrecta responde lo mismo (401),
// para no revelar qué emails están registrados.
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (![email, password].every(esTexto)) {
      return res
        .status(400)
        .json({ mensaje: "Email y contraseña son obligatorios." });
    }

    const user = await User.findOne({ email: normalizarEmail(email) }).select(
      "+password"
    );

    if (!user || !(await user.compararPassword(password))) {
      return res.status(401).json({ mensaje: "Email o contraseña incorrectos." });
    }

    res.json({ token: generarToken(user), usuario: datosUsuario(user) });
  } catch (err) {
    next(err);
  }
};

// Devuelve al usuario logueado (lo carga el middleware verifyToken en req.user).
const perfil = (req, res) => {
  res.json(datosUsuario(req.user));
};

module.exports = {
  register,
  login,
  perfil,
};
