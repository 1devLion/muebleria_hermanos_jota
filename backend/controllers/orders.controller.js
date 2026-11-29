const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");

// Crea un pedido usando los productos y precios actuales de la base.
const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ mensaje: "El pedido debe incluir al menos un producto." });
    }

    // El cliente envía solo el ID del producto y la cantidad.
    // El nombre y el precio los obtenemos de la base para no confiar en el navegador.
    const itemsNormalizados = [];

    for (const item of items) {
      if (!item || !mongoose.Types.ObjectId.isValid(item.producto)) {
        return res
          .status(400)
          .json({
            mensaje: "Todos los items deben tener un ID de producto válido.",
          });
      }

      if (!Number.isInteger(item.cantidad) || item.cantidad < 1) {
        return res
          .status(400)
          .json({
            mensaje:
              "La cantidad de cada producto debe ser un entero mayor a cero.",
          });
      }

      itemsNormalizados.push({
        productoId: String(item.producto),
        cantidad: item.cantidad,
      });
    }

    const idsUnicos = [
      ...new Set(itemsNormalizados.map((item) => item.productoId)),
    ];
    const productos = await Product.find({ _id: { $in: idsUnicos } });
    const productosPorId = new Map(
      productos.map((producto) => [producto._id.toString(), producto]),
    );

    if (productosPorId.size !== idsUnicos.length) {
      return res
        .status(404)
        .json({ mensaje: "Uno o más productos del pedido no existen." });
    }

    // Guardamos una copia del nombre y del precio para conservar el historial del pedido.
    const itemsDelPedido = itemsNormalizados.map(({ productoId, cantidad }) => {
      const producto = productosPorId.get(productoId);

      return {
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad,
      };
    });

    const total = itemsDelPedido.reduce(
      (acumulado, item) => acumulado + item.precio * item.cantidad,
      0,
    );

    // req.user lo agrega verifyToken después de validar el JWT.
    const pedido = await Order.create({
      usuario: req.user._id,
      items: itemsDelPedido,
      total,
    });

    return res.status(201).json(pedido);
  } catch (err) {
    next(err);
  }
};

// Devuelve únicamente los pedidos del usuario autenticado.
const getMyOrders = async (req, res, next) => {
  try {
    const pedidos = await Order.find({ usuario: req.user._id }).sort({
      createdAt: -1,
    });

    return res.json(pedidos);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
};
