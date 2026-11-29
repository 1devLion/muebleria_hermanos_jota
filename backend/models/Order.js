const mongoose = require('mongoose');

// Cada item guarda una "foto" del nombre y el precio al momento de comprar,
// así el historial no cambia si después se edita o elimina el producto.
const itemSchema = new mongoose.Schema({
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Cada item necesita un producto']
  },
  nombre: {
    type: String,
    required: [true, 'Cada item necesita el nombre del producto']
  },
  precio: {
    type: Number,
    required: [true, 'Cada item necesita el precio del producto'],
    min: [0, 'El precio no puede ser negativo']
  },
  cantidad: {
    type: Number,
    required: [true, 'Cada item necesita una cantidad'],
    min: [1, 'La cantidad mínima es 1'],
    validate: {
      validator: Number.isInteger,
      message: 'La cantidad debe ser un número entero'
    }
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'El pedido necesita un usuario']
  },
  items: {
    type: [itemSchema],
    validate: {
      validator: (items) => items.length > 0,
      message: 'El pedido debe tener al menos un producto'
    }
  },
  total: {
    type: Number,
    required: [true, 'El pedido necesita un total'],
    min: [0, 'El total no puede ser negativo']
  }
}, {
  // createdAt es la fecha del pedido
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
