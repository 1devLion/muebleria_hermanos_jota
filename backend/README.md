# Backend - Mueblería Hermanos Jota

API REST en Node.js + Express conectada a MongoDB (Atlas) con Mongoose. Ofrece el CRUD de productos, registro e inicio de sesión de usuarios con JWT, rutas protegidas por rol y pedidos asociados al usuario logueado.

## Variables de entorno

Se definen en `backend/.env` (ese archivo **no se sube al repo**; la plantilla es `.env.example`).

| Variable | Obligatoria | Descripción |
|---|---|---|
| `MONGODB_URI` | Sí | Cadena de conexión de Atlas, con el nombre de la base antes del `?` (por ejemplo `.../muebleria-jota?retryWrites=true&w=majority`). |
| `PORT` | No | Puerto de la API. Por defecto `3001`. |
| `CLIENT_ORIGIN` | No | Origen del frontend permitido por CORS. Por defecto `http://localhost:5173`. En producción, la URL del frontend desplegado. |
| `JWT_SECRET` | Sí | Secreto con el que se firman los tokens de sesión. Tiene que ser una cadena larga y aleatoria, y **distinta en producción**. Si falta, el registro y el login responden `500`. |
| `JWT_EXPIRES_IN` | No | Duración del token (por ejemplo `7d` o `12h`). Por defecto `7d`. |
| `ADMIN_EMAIL` | Solo para el script | Email del usuario administrador que crea `createAdmin.js`. |
| `ADMIN_PASSWORD` | Solo para el script | Contraseña de ese administrador (mínimo 6 caracteres). |

Para generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Cada integrante genera el suyo para desarrollo. No lo compartas ni lo subas al repo: quien lo tenga puede fabricar un token de cualquier usuario. Si cambiás algo del `.env`, reiniciá el servidor, porque solo se lee al arrancar.

## Autenticación y roles

- **Registro y login:** devuelven un JWT firmado con `JWT_SECRET`. El token lleva solo el `id` del usuario y vence según `JWT_EXPIRES_IN`.
- **Contraseñas:** se guardan hasheadas con bcrypt (el hash lo hace el modelo `User` antes de guardar). Nunca se devuelven en las respuestas.
- **Roles:** `cliente` (por defecto) y `admin`. Todo registro público crea un `cliente`; el rol no se toma del body. El rol se lee de la base en cada petición, así que un cambio de rol se aplica enseguida.
- **Quién accede a qué:**

| Acceso | Rutas |
|---|---|
| Público | `GET /`, `GET /api/productos`, `GET /api/productos/:id`, `POST /api/auth/registro`, `POST /api/auth/login` |
| Usuario logueado | `GET /api/auth/perfil`, `POST /api/pedidos`, `GET /api/pedidos` |
| Solo admin | `POST /api/productos`, `PUT /api/productos/:id`, `DELETE /api/productos/:id` |

### Header Authorization

Las rutas protegidas esperan el token que devolvió el login o el registro en este header:

```
Authorization: Bearer <token>
```

Ejemplo con curl (en PowerShell usá `curl.exe`, porque `curl` es un alias de otro comando):

```bash
curl http://localhost:3001/api/auth/perfil -H "Authorization: Bearer <token>"
```

En Postman: pestaña **Authorization**, tipo **Bearer Token** y pegá el token.

Si el header falta, el token es inválido o venció, la API responde `401`. Si el token es válido pero el usuario no es admin en una ruta de admin, responde `403`.

### Crear el usuario administrador

No hay registro público de admins: el administrador se crea con un script.

1. En `backend/.env` agregá `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
2. Parado en `backend/`, corré:

```bash
node createAdmin.js
```

El script crea el usuario en la base a la que apunte `MONGODB_URI`, con nombre "Administrador", rol `admin` y la contraseña hasheada. Si ya existe un usuario con ese email, no crea otro y no cambia su rol (si ese email ya se registró como cliente, usá otro email o cambiale el rol a mano en Atlas). Cuando termina, conviene borrar `ADMIN_PASSWORD` del `.env`.

## Modelo Product

| Campo | Tipo | Notas |
|---|---|---|
| `nombre` | String | Obligatorio. |
| `descripcion` | String | |
| `precio` | Number | Obligatorio, no puede ser negativo. |
| `stock` | Number | Por defecto `0`. Debe ser un número entero y no puede ser negativo. |
| `imagenUrl` | String | Ruta relativa (`img/products/...`) o URL absoluta. |
| `medidas`, `materiales`, `acabado` | String | Opcionales, conservados del catálogo original. |

Cada producto tiene además el `_id` que genera MongoDB y los campos `createdAt` y `updatedAt`, que agrega Mongoose automáticamente.

## Modelo User

| Campo | Tipo | Notas |
|---|---|---|
| `nombre` | String | Obligatorio. |
| `email` | String | Obligatorio, único, con formato válido. Se guarda en minúsculas. |
| `password` | String | Obligatoria, mínimo 6 caracteres. Se guarda hasheada y no viaja en las consultas. |
| `rol` | String | `cliente` o `admin`. Por defecto `cliente`. |

## Modelo Order

| Campo | Tipo | Notas |
|---|---|---|
| `usuario` | ObjectId | Referencia al `User` dueño del pedido. Lo toma del token. |
| `items` | Array | Al menos uno. Cada item guarda `producto` (id), `nombre`, `precio` y `cantidad` (entero, mínimo 1). |
| `total` | Number | Lo calcula el servidor. |

El nombre y el precio de cada item son una copia del producto al momento de comprar, así el historial no cambia si después se edita o elimina el producto. `createdAt` es la fecha del pedido.

## Endpoints

| Método | Ruta | Acceso | Descripción | Respuestas |
|---|---|---|---|---|
| GET | `/` | Público | Mensaje de bienvenida. | 200 |
| POST | `/api/auth/registro` | Público | Crea un usuario `cliente` y devuelve su token. | 201, 400, 409 |
| POST | `/api/auth/login` | Público | Valida las credenciales y devuelve un token. | 200, 400, 401 |
| GET | `/api/auth/perfil` | Logueado | Devuelve el usuario del token. | 200, 401 |
| GET | `/api/productos` | Público | Devuelve todos los productos. | 200 |
| GET | `/api/productos/:id` | Público | Devuelve un producto por `_id`. | 200, 400 (id inválido), 404 |
| POST | `/api/productos` | Admin | Crea un producto. | 201, 400, 401, 403 |
| PUT | `/api/productos/:id` | Admin | Actualiza un producto existente. | 200, 400, 401, 403, 404 |
| DELETE | `/api/productos/:id` | Admin | Elimina un producto. | 200, 400, 401, 403, 404 |
| POST | `/api/pedidos` | Logueado | Crea un pedido a nombre del usuario del token. | 201, 400, 401, 404 |
| GET | `/api/pedidos` | Logueado | Devuelve los pedidos del usuario, del más nuevo al más viejo. | 200, 401 |

### Ejemplos de productos

**GET `/api/productos`** → `200`

```json
[
  {
    "_id": "6720f3a9c1d2e4b5a6f70812",
    "nombre": "Mesa de Noche Aconcagua",
    "descripcion": "Mesa de noche con cajón oculto y repisa inferior en roble certificado FSC®...",
    "precio": 145000,
    "stock": 10,
    "imagenUrl": "img/products/mesa_noche_aconcagua.webp",
    "medidas": "45 × 35 × 60 cm",
    "materiales": "Roble macizo FSC®, herrajes soft-close. Barniz mate de poliuretano.",
    "acabado": "aceite-lino"
  }
]
```

**POST `/api/productos`** → `201` (requiere `Authorization: Bearer <token>` de un admin)

```json
{
  "nombre": "Silla Nogal",
  "descripcion": "Silla de nogal con asiento tapizado.",
  "precio": 120000,
  "stock": 5,
  "imagenUrl": "img/products/silla_nogal.webp"
}
```

Va a responder con el producto creado, mostrando su `_id`. Si falta `nombre` o `precio`, tira un `400`. Sin token responde `401` y con el token de un cliente, `403`.

**PUT `/api/productos/:id`** → `200` (admin)

```json
{ "precio": 130000, "stock": 8 }
```

Responde con el producto ya actualizado. Si no existe suelta un `404`.

**DELETE `/api/productos/:id`** → `200` (admin)

```json
{ "mensaje": "Producto eliminado." }
```

Si no existe también `404`.

### Ejemplos de autenticación

**POST `/api/auth/registro`** → `201`

```json
{
  "nombre": "Ana Pérez",
  "email": "ana@example.com",
  "password": "secreto123"
}
```

Responde con el token y los datos del usuario, así queda logueado al registrarse:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "_id": "6740a1b2c3d4e5f607182930",
    "nombre": "Ana Pérez",
    "email": "ana@example.com",
    "rol": "cliente"
  }
}
```

Si falta algún campo o el email o la contraseña no son válidos, responde `400`. Si el email ya está registrado, responde `409` con `{ "mensaje": "El email ya está registrado." }`.

**POST `/api/auth/login`** → `200`

```json
{
  "email": "ana@example.com",
  "password": "secreto123"
}
```

Responde con la misma forma que el registro (`{ token, usuario }`). Si el email no existe o la contraseña es incorrecta, responde `401` con el mismo mensaje en los dos casos (`"Email o contraseña incorrectos."`), para no revelar qué emails están registrados.

**GET `/api/auth/perfil`** → `200` (requiere el header `Authorization`)

```json
{
  "_id": "6740a1b2c3d4e5f607182930",
  "nombre": "Ana Pérez",
  "email": "ana@example.com",
  "rol": "cliente"
}
```

### Ejemplos de pedidos

**POST `/api/pedidos`** → `201` (requiere el header `Authorization`)

El cliente manda solo el id del producto y la cantidad. El nombre, el precio y el total los toma el servidor de la base:

```json
{
  "items": [
    { "producto": "6720f3a9c1d2e4b5a6f70812", "cantidad": 2 },
    { "producto": "6720f3a9c1d2e4b5a6f70899", "cantidad": 1 }
  ]
}
```

Responde con el pedido creado, asociado al usuario del token:

```json
{
  "_id": "6740b7c8d9e0f1a203142536",
  "usuario": "6740a1b2c3d4e5f607182930",
  "items": [
    {
      "producto": "6720f3a9c1d2e4b5a6f70812",
      "nombre": "Mesa de Noche Aconcagua",
      "precio": 145000,
      "cantidad": 2
    },
    {
      "producto": "6720f3a9c1d2e4b5a6f70899",
      "nombre": "Silla Nogal",
      "precio": 120000,
      "cantidad": 1
    }
  ],
  "total": 410000,
  "createdAt": "2026-11-29T22:30:00.000Z",
  "updatedAt": "2026-11-29T22:30:00.000Z",
  "__v": 0
}
```

Responde `400` si `items` no es una lista con al menos un producto, si algún id no es válido o si alguna cantidad no es un entero mayor a cero, y `404` si algún producto no existe.

**GET `/api/pedidos`** → `200` (requiere el header `Authorization`)

Devuelve un array con los pedidos del usuario logueado, del más nuevo al más viejo, con la misma forma que el pedido de arriba. Si todavía no hizo ninguno, devuelve `[]`.

## Errores

Los errores responden en JSON con la forma `{ "mensaje": "..." }`:

```json
{ "mensaje": "Producto no encontrado." }
```

| Código | Cuándo |
|---|---|
| 400 | Datos inválidos, id con formato incorrecto o falla de validación del esquema. |
| 401 | Falta el token, es inválido, venció, o el usuario del token ya no existe. También un login con credenciales incorrectas. |
| 403 | El token es válido pero el usuario no es admin en una ruta de admin. |
| 404 | El producto no existe o la ruta no existe. |
| 409 | El email ya está registrado. |
| 500 | Error no controlado del servidor (por ejemplo, falta `JWT_SECRET`). |

Si la ruta no existe suelta un 404 en JSON. Los errores no controlados (incluyendo los de validación e id inválido de Mongoose) los resuelve `middlewares/errorHandler.js`, y `middlewares/logger.js` registra cada petición en consola.
