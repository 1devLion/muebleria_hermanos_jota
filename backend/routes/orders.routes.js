const express = require("express");
const { verifyToken } = require("../middlewares/auth");
const {
  createOrder,
  getMyOrders,
} = require("../controllers/orders.controller");

const router = express.Router();

// Las dos rutas requieren que el usuario haya iniciado sesión.
router.use(verifyToken);

router.post("/", createOrder);
router.get("/", getMyOrders);

module.exports = router;
