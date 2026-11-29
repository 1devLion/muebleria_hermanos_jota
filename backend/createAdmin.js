// Carga las variables de backend/.env antes de usarlas.
require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");

const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error("Definí ADMIN_EMAIL y ADMIN_PASSWORD en backend/.env.");
    process.exitCode = 1;
    return;
  }

  await connectDB();

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log(
        `Ya existe un usuario con el email ${email}; no se creó otro.`,
      );
      return;
    }

    // El modelo User hashea la contraseña antes de guardarla.
    await User.create({
      nombre: "Administrador",
      email,
      password,
      rol: "admin",
    });

    console.log(`Usuario administrador creado para ${email}.`);
  } catch (err) {
    console.error("No se pudo crear el administrador:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
