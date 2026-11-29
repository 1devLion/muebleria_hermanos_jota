const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verifica el header "Authorization: Bearer <token>" y deja al usuario en req.user.
// Responde 401 si falta el token, es inválido o venció.
const verifyToken = async (req, res, next) => {
  try {
    const [esquema, token] = (req.headers.authorization || "").split(" ");

    if (esquema !== "Bearer" || !token) {
      return res
        .status(401)
        .json({ mensaje: "Falta el token de autenticación." });
    }

    let payload;
    try {
      // Solo se acepta el algoritmo con el que firmamos.
      payload = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      });
    } catch (err) {
      const mensaje =
        err.name === "TokenExpiredError"
          ? "La sesión venció. Iniciá sesión de nuevo."
          : "Token inválido.";
      return res.status(401).json({ mensaje });
    }

    // Se lee al usuario de la base: si lo borraron o cambió de rol, se nota enseguida.
    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(401).json({ mensaje: "El usuario del token ya no existe." });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// Se usa DESPUÉS de verifyToken: solo deja pasar a usuarios con rol "admin" (403 si no).
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.rol !== "admin") {
    return res
      .status(403)
      .json({ mensaje: "No tenés permiso para realizar esta acción." });
  }
  next();
};

module.exports = {
  verifyToken,
  requireAdmin,
};
