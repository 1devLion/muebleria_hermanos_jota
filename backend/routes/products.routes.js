const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/products.controller");
const { verifyToken, requireAdmin } = require("../middlewares/auth");

const router = express.Router();

// La consulta del catálogo sigue siendo pública.
router.get("/", getProducts);
router.get("/:id", getProductById);

// Para crear, editar o eliminar productos hace falta un token y rol admin.
router.post("/", verifyToken, requireAdmin, createProduct);
router.put("/:id", verifyToken, requireAdmin, updateProduct);
router.delete("/:id", verifyToken, requireAdmin, deleteProduct);

module.exports = router;
