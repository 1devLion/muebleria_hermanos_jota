const express = require("express");
const { register, login, perfil } = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/auth");

const router = express.Router();

router.post("/registro", register);
router.post("/login", login);
router.get("/perfil", verifyToken, perfil);

module.exports = router;
