const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Costo de bcrypt: 10 es el equilibrio habitual entre seguridad y velocidad.
const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'El email no es válido']
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
    // No viaja en las consultas salvo que se pida con .select('+password')
    select: false
  },
  rol: {
    type: String,
    enum: {
      values: ['cliente', 'admin'],
      message: 'El rol debe ser cliente o admin'
    },
    default: 'cliente'
  }
}, {
  timestamps: true,
  toJSON: {
    // Por si algún día se serializa un usuario completo: el password nunca sale.
    transform: (doc, ret) => {
      delete ret.password;
      return ret;
    }
  }
});

// Hashea la contraseña antes de guardarla. Mongoose valida (largo mínimo incluido)
// ANTES de correr este hook, así que el mínimo se aplica a la contraseña real
// y no al hash. Solo hashea si la contraseña es nueva o cambió.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

// Compara una contraseña en texto plano contra el hash guardado.
// Requiere haber traído el usuario con .select('+password').
userSchema.methods.compararPassword = function (passwordIngresada) {
  return bcrypt.compare(passwordIngresada, this.password);
};

module.exports = mongoose.model('User', userSchema);
