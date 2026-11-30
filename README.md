# E-commerce: Mueblería Hermanos Jota <!-- omit from toc -->

E-commerce desarrollado como proyecto final de la certificación Full Stack Developer. Es una aplicación MERN completa: catálogo, detalle de producto, carrito, registro e inicio de sesión de usuarios, pedidos a nombre del cliente y administración de productos, con un frontend en **React** que consume una API propia en **Node.js + Express** y está desplegada en la nube.

---

## Índice <!-- omit from toc -->

- [Integrantes](#integrantes)
- [Despliegue en Producción](#despliegue-en-producción)
- [Forma de trabajo](#forma-de-trabajo)
  - [Git](#git)
- [Descripción del proyecto](#descripción-del-proyecto)
  - [Funcionalidades principales](#funcionalidades-principales)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Arquitectura y decisiones tomadas](#arquitectura-y-decisiones-tomadas)
- [Instalación y ejecución](#instalación-y-ejecución)
  - [1. Backend (puerto 3001)](#1-backend-puerto-3001)
  - [2. Crear el usuario administrador](#2-crear-el-usuario-administrador)
  - [3. Frontend (puerto 5173)](#3-frontend-puerto-5173)
  - [Variables de entorno](#variables-de-entorno)
- [Rutas del frontend](#rutas-del-frontend)
- [API](#api)
- [Flujo de trabajo](#flujo-de-trabajo)

---

## Integrantes

- [Alexis Antiñanco](https://github.com/1devLion)
- [Martin Bentancor](https://github.com/bentadev)
- [Kevin Jonathan Puca Patiño](https://github.com/KevinJPP)

> **Nota:** [Tamara Guidetti](https://github.com/Tamy594) (sprints 3–4) y [Ramiro Rosales](https://github.com/ramirosales52) (sprints 5–6) integraron el equipo en etapas anteriores y se dieron de baja del programa. Sus aportes quedaron reflejados en el historial de commits del repositorio.

---

## Despliegue en Producción

- **Frontend (Vercel):** https://muebleriahermanosjota-orpin.vercel.app
- **Backend (Render):** https://muebleria-hermanos-jota-ntpd.onrender.com
- **Base de datos:** MongoDB Atlas

El frontend y el backend viven en dominios distintos, por eso el backend permite por CORS únicamente el origen del frontend desplegado (ver [Variables de entorno](#variables-de-entorno)). Si el backend estuvo un rato sin recibir peticiones, la primera respuesta puede tardar unos segundos mientras el servicio se reactiva.

---

## Forma de trabajo

Trabajamos por sprints y, mediante una especie de pseudo-Jira: organizamos las tareas en Google Docs.

- **Tabla de tareas (una por sprint):** columnas Tarea, Se encarga, Estado, Archivos involucrados y ¿Depende de algo?
- **Tabla guía (una cada dos sprints):** para cada archivo, qué debe traer adentro.

<details>
<summary>Ver tabla de tareas del sprint 5</summary>

<img src="docs/img/tabla-sprint-5.webp" alt="Tabla de tareas del sprint 5">

</details>

<details>
<summary>Ver tabla guía de los sprints 5 y 6</summary>

<img src="docs/img/tabla-guia-sprint-5-6.webp" alt="Tabla guía de los sprints 5 y 6">

</details>

Cada uno elige las tareas que desea hacer. Si la tarea depende de un archivo previo enlazado a una tarea anterior, esta no puede comenzar hasta que el archivo previo esté terminado. Hay 4 estados: Sin completar, En curso, Completado y Esperando dependencias. Cuando alguien termina una tarea, marca esa casilla como completada.

En los sprints 7 y 8 repartimos el trabajo en dos mitades que se podían hacer en paralelo: el sprint 7 fue el backend (autenticación, pedidos y seguridad de la API) y el sprint 8 el frontend (contextos, páginas de sesión, rutas protegidas y checkout) más el despliegue. Como el frontend dependía del backend solo por el contrato de la API (rutas y formatos de respuesta), ese contrato se fijó primero y cada mitad se desarrolló contra él.

### Git

- Una rama por tarea, con nombre `tipo/descripcion-corta` (por ejemplo, `feat/backend-configuracion-mongodb`).
- Commits con Conventional Commits y la descripción en español: `feat(backend): agregar modelo Product`.
- No se commitea directo a `main`: los cambios se integran con Pull Request.
- Cada tarea indica de qué otra depende y cada archivo tiene un solo responsable por tarea, para evitar conflictos al mergear.

## Descripción del proyecto

E-commerce de la Mueblería Hermanos Jota con un frontend en React y una API propia en Node.js + Express que guarda productos, usuarios y pedidos en MongoDB Atlas. Permite navegar el catálogo, ver el detalle de cada producto (materiales, acabado y programa de garantía), crear una cuenta, armar un carrito, finalizar la compra a nombre del cliente y consultar los pedidos propios. Los administradores, además, pueden crear, editar y eliminar productos.

### Funcionalidades principales

- **Inicio** con banner principal (Hero) y 3 productos destacados
- **Catálogo** (`/productos`) con buscador en tiempo real por nombre o descripción, y estados de carga y error
- **Detalle de producto** (`/productos/:id`) con imagen, descripción, medidas, materiales, acabado, programa de garantía y botón para añadir al carrito. Los botones Editar y Eliminar (con confirmación) los ve solo un administrador
- **Registro** (`/registro`) y **login** (`/login`): formularios controlados con validación del lado del cliente y errores de la API dentro del formulario. La contraseña se hashea en el backend y el login devuelve un JWT
- **Sesión persistente:** el frontend guarda el token y mantiene al usuario logueado al recargar la página; el token se valida contra la API al iniciar
- **Navegación según la sesión:** sin sesión, el Navbar muestra Iniciar sesión y Registrarse; con sesión, el nombre, Mis pedidos, Perfil y Cerrar sesión, y el link de Administración solo para administradores
- **Rutas protegidas:** `/perfil` y `/mis-pedidos` redirigen a `/login` si no hay sesión (y después del login vuelven a la página a la que se quería entrar). Las rutas `/admin/*` exigen además el rol de administrador
- **Carrito global** (Context API) con contador en el Navbar y vista previa desplegable (sumar, restar, quitar, vaciar y total)
- **Finalizar compra:** solo funciona con sesión (sin sesión lleva a `/login`). El pedido se registra a nombre del usuario del token, el carrito se vacía si salió bien y se redirige a **Mis pedidos** (`/mis-pedidos`), con la fecha, los productos y el total de cada pedido
- **Perfil** (`/perfil`) con los datos del usuario y el botón de cerrar sesión
- **Administración de productos:** alta (`/admin/crear-producto`) y edición (`/admin/editar-producto/:id`) con un mismo formulario controlado y validación del lado del cliente. Solo para administradores, tanto en la interfaz como en la API
- **Formulario de contacto** (`/contacto`) controlado, con validación del lado del cliente y mensaje de éxito. No envía los datos a ningún servidor
- **Página 404** para las rutas que no existen
- **API REST** con CRUD de productos, autenticación con JWT, pedidos, rutas protegidas por rol, CORS restringido al cliente, logger de peticiones y manejo centralizado de errores

---

## Tecnologías utilizadas

- **Frontend:** React 19, React Router DOM 7, Context API, Vite, CSS3 (variables CSS para la identidad de marca)
- **Backend:** Node.js 20.19 o superior, Express 5, Mongoose 9, bcrypt, jsonwebtoken, dotenv, cors
- **Base de datos:** MongoDB Atlas
- **Despliegue:** Vercel (frontend) y Render (backend)
- **Git y GitHub:** control de versiones en equipo, con ramas por tarea y Pull Requests

---

## Estructura del proyecto

```
muebleria_hermanos_jota/
├── backend/                  API REST (Express + Mongoose)
│   ├── config/db.js          Conexión a MongoDB
│   ├── controllers/          auth, orders y products (la lógica de cada recurso)
│   ├── data/products.js      Catálogo inicial (lo usa seed.js)
│   ├── middlewares/          logger, errorHandler y auth (verifyToken y requireAdmin)
│   ├── models/               Product, User y Order
│   ├── routes/               auth, orders y products (rutas de /api/auth, /api/pedidos y /api/productos)
│   ├── createAdmin.js        Script que crea el usuario administrador
│   ├── seed.js               Carga el catálogo inicial en la base
│   └── server.js
├── client/                   Aplicación React (Vite)
│   ├── public/img/           Imágenes de productos, banner y logo
│   ├── vercel.json           Rewrite para que funcionen las rutas de la SPA
│   └── src/
│       ├── components/       Navbar, Hero, Footer, ProductCard, ProductList,
│       │                     ProductDetail, ProductForm, CartPreview, CheckoutButton,
│       │                     ProtectedRoute, ContactForm
│       ├── context/          AuthContext y CartContext (estado global)
│       ├── data/             Acabados y programa de garantía
│       ├── pages/            Inicio, Productos, ProductoDetalle, Contacto, Registro, Login,
│       │                     Perfil, MisPedidos, AdminCrearProducto, AdminEditarProducto, NotFound
│       ├── services/         http.js (fetch y errores), productsApi.js, authApi.js, ordersApi.js
│       ├── utils/            imageSrc.js, token.js (guardar, leer y borrar el JWT)
│       ├── App.jsx           Rutas
│       ├── main.jsx          BrowserRouter y providers de los contextos
│       └── config.js         URL base de la API
├── legacy/                   Primera versión del sitio (sprints 1 y 2, HTML/CSS/JS puro); ya no se usa
└── docs/img/                 Capturas del tablero de tareas
```

---

## Arquitectura y decisiones tomadas

El proyecto es una aplicación cliente-servidor: el frontend no tiene datos propios, los pide a la API, y la API los guarda en MongoDB. Cada petición protegida viaja con el header `Authorization: Bearer <token>`.

**Backend (`/backend`)**
- Express con las rutas separadas en `express.Router` (`auth`, `orders` y `products`). Las rutas solo asignan cada endpoint a su controlador y a los middlewares que correspondan; la lógica vive en `controllers/`.
- **Modelo `Product`** (Mongoose): `nombre` (obligatorio), `descripcion`, `precio` (obligatorio, no negativo), `stock` (entero no negativo, por defecto 0), `imagenUrl` y, opcionales, `medidas`, `materiales` y `acabado`.
- **Modelo `User`:** `nombre`, `email` (único, en minúsculas, con formato válido), `password` (mínimo 6 caracteres, oculta en las consultas) y `rol` (`cliente` o `admin`, por defecto `cliente`).
- **Modelo `Order`:** `usuario` (referencia a `User`), `items` (producto, nombre, precio y cantidad) y `total`. Mongoose agrega `createdAt` y `updatedAt` en todos los modelos (`timestamps`); `createdAt` es la fecha del pedido.
- Las respuestas son JSON plano (array u objeto) y los errores siempre llegan como `{ mensaje }`.
- Middlewares: `logger` global (método y URL), `express.json()`, CORS habilitado solo para `CLIENT_ORIGIN`, un manejador de 404 en JSON y un `errorHandler` centralizado al final de la cadena (ids con formato inválido y errores de validación responden 400, email duplicado responde 409).
- `server.js` conecta a la base antes de empezar a escuchar; si la conexión falla, el proceso termina.
- Los secretos (cadena de conexión y `JWT_SECRET`) van en variables de entorno y nunca en el código. En local, en `backend/.env`, que no se sube al repositorio.

**Autenticación y seguridad**
- **Contraseñas con bcrypt:** el hash se hace en un hook `pre("save")` del modelo `User`, y no en el controlador. Así el mínimo de 6 caracteres valida la contraseña real (y no el hash) y el script del administrador reutiliza el mismo código.
- **JWT con solo el `id`:** el token se firma con `JWT_SECRET` y vence según `JWT_EXPIRES_IN` (7 días por defecto). El rol no va en el token: `verifyToken` vuelve a leer al usuario de la base en cada petición protegida, así que un cambio de rol se aplica al instante y el token de un usuario borrado deja de servir. El costo es una lectura a la base por petición.
- **Middlewares:** `verifyToken` responde 401 si el token falta, es inválido o venció; `requireAdmin` responde 403 si el usuario no es administrador.
- **Qué se protege:** los GET de productos son públicos. Crear, editar y eliminar productos exige un administrador. Los pedidos y el perfil exigen estar logueado. La protección real está en la API: las rutas protegidas del frontend (`ProtectedRoute`) solo mejoran la experiencia, porque cualquier código del navegador se puede modificar.
- **Roles:** todo registro público crea un usuario `cliente`; el rol nunca se toma del body. El administrador se crea con un script (ver [Crear el usuario administrador](#2-crear-el-usuario-administrador)), no hay registro público de administradores.
- **Login sin filtrar datos:** un email inexistente y una contraseña incorrecta responden el mismo 401 y el mismo mensaje, para no revelar qué emails están registrados.
- **El total del pedido lo calcula el servidor:** el cliente manda solo el id y la cantidad de cada producto; el backend busca los productos en la base, toma sus precios reales y calcula el total. Cada item guarda una copia del nombre y el precio al momento de comprar, así el historial no cambia si después se edita o elimina el producto.

**Frontend (`/client`)**
- **React Router DOM:** `BrowserRouter` en `main.jsx` y las rutas en `App.jsx`. Se usa `useParams` en el detalle y la edición, y `useNavigate` para navegar después de iniciar sesión, registrarse, comprar o crear, editar o eliminar un producto.
- **Context API para el estado global:** `AuthContext` guarda el usuario, el token y el estado de carga, y expone `login`, `register` y `logout`; `CartContext` guarda el carrito y todas sus operaciones. Se consumen con los hooks `useAuth` y `useCart`. En `main.jsx` los providers envuelven a `App` dentro del `BrowserRouter`, así cualquier componente puede acceder a ellos.
- **Persistencia de la sesión:** al iniciar, `AuthContext` toma el token guardado y lo valida pidiendo el perfil a la API. Si la API responde 401, limpia la sesión; mientras valida, `ProtectedRoute` muestra "Cargando..." para no redirigir a `/login` por error.
- **`ProtectedRoute`:** si no hay sesión redirige a `/login` recordando a dónde se iba, y con la prop `adminOnly` redirige al inicio a quien no sea administrador.
- **El token se guarda en `localStorage`:** la API y el frontend están en dominios distintos (Render y Vercel), y con tokens en el header `Authorization` no hace falta configurar cookies entre sitios ni protegerse de CSRF. La contrapartida es que el JavaScript de la página puede leer el token, así que un ataque XSS podría robarlo. Para reducir ese riesgo el frontend no inserta HTML sin escapar (React escapa lo que se muestra), el token vence a los 7 días por defecto y se valida contra la API al iniciar. Una alternativa para un entorno de producción real sería una cookie `httpOnly`, con el costo de configurar CORS con credenciales y protección CSRF.
- **El carrito vive en memoria:** se guarda en `CartContext` y se reinicia al recargar la página. Se vacía automáticamente después de un pedido exitoso.
- `services/http.js` concentra el `fetch`, el header `Authorization` y el manejo de errores: lanza un `Error` con el mensaje que devuelve el backend y el estado HTTP en `error.status`. `productsApi.js`, `authApi.js` y `ordersApi.js` lo reutilizan.
- `ProductList`, `ProductoDetalle`, `AdminEditarProducto` y `MisPedidos` piden los datos en un `useEffect` y manejan los estados de carga y error (el detalle también distingue "no encontrado", y Mis pedidos el caso sin pedidos). Ignoran la respuesta si el componente se desmonta antes de que llegue.
- `ProductForm` es un formulario controlado que se reutiliza para crear y editar; valida nombre, precio y que el stock sea un entero no negativo.
- Los acabados y el programa de garantía están en `client/src/data`: el backend solo guarda el id del acabado de cada producto.
- El cliente se creó con **Vite** en lugar de `create-react-app`, que está discontinuado.

---

## Instalación y ejecución

Necesitás **Node.js 20.19 o superior**, **npm** y una base en **MongoDB Atlas**. Hay que levantar los dos servidores, cada uno en su propia terminal.

### 1. Backend (puerto 3001)

```bash
cd backend
cp .env.example .env     # completá MONGODB_URI y JWT_SECRET (ver abajo)
npm install
node seed.js             # opcional: carga los 11 productos (borra los que haya)
npm start
```

Para generar el valor de `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

La API queda en `http://localhost:3001`. Para comprobar que funciona, abrí `http://localhost:3001/api/productos`. Si cambiás algo del `.env`, reiniciá el servidor: solo se lee al arrancar.

### 2. Crear el usuario administrador

No hay registro público de administradores: el primero se crea con un script.

1. En `backend/.env` completá `ADMIN_EMAIL` y `ADMIN_PASSWORD` (mínimo 6 caracteres).
2. Con el backend configurado, corré desde `backend/`:

```bash
node createAdmin.js
```

El script crea el usuario con el rol `admin` y la contraseña hasheada en la base a la que apunte `MONGODB_URI`. Si ya existe un usuario con ese email, no crea otro y tampoco le cambia el rol. Cuando termina, conviene borrar `ADMIN_PASSWORD` del `.env`. Para tener un administrador en producción, hay que correr el script con la `MONGODB_URI` de la base de producción.

Después ingresá con ese email y contraseña desde `/login`: aparece el link de **Administración** en el Navbar.

### 3. Frontend (puerto 5173)

```bash
cd client
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`. Todas las pantallas que consultan datos necesitan el backend corriendo; si no, muestran un mensaje de error de conexión.

### Variables de entorno

| Variable | Dónde | Obligatoria | Valor por defecto | Para qué sirve |
| --- | --- | --- | --- | --- |
| `MONGODB_URI` | backend (`.env`) | Sí | — | Cadena de conexión de MongoDB Atlas |
| `PORT` | backend (`.env`) | No | `3001` | Puerto de la API |
| `CLIENT_ORIGIN` | backend (`.env`) | No | `http://localhost:5173` | Único origen permitido por CORS |
| `JWT_SECRET` | backend (`.env`) | Sí | — | Secreto con el que se firman los tokens. Cadena larga y aleatoria, **distinta en producción**. Sin ella, el registro y el login fallan con un 500 |
| `JWT_EXPIRES_IN` | backend (`.env`) | No | `7d` | Duración de la sesión (por ejemplo `12h` o `7d`) |
| `ADMIN_EMAIL` | backend (`.env`) | Solo para `createAdmin.js` | — | Email del administrador inicial |
| `ADMIN_PASSWORD` | backend (`.env`) | Solo para `createAdmin.js` | — | Contraseña del administrador inicial |
| `VITE_API_URL` | client (`.env`) | No | `http://localhost:3001` | URL base de la API |

Hay plantillas en `backend/.env.example` y `client/.env.example`. El archivo `.env` real nunca se sube al repositorio, y el `JWT_SECRET` no se comparte: quien lo tenga puede fabricar un token de cualquier usuario. Cada integrante genera el suyo para desarrollo.

**En producción** las variables se configuran en el panel de cada servicio de hosting:

- **Render (backend):** `MONGODB_URI`, `JWT_SECRET` (distinto del de desarrollo), `JWT_EXPIRES_IN` y `CLIENT_ORIGIN` con la URL del frontend en Vercel, sin barra final. `PORT` lo define Render.
- **Vercel (frontend):** `VITE_API_URL` con la URL del backend en Render. Vite la lee al compilar, así que tiene que estar definida antes del build: si la cambiás, hay que volver a desplegar.

---

## Rutas del frontend

| Ruta | Acceso | Página |
| --- | --- | --- |
| `/` | Público | Inicio |
| `/productos` | Público | Catálogo |
| `/productos/:id` | Público | Detalle de producto |
| `/contacto` | Público | Formulario de contacto |
| `/registro` | Público | Registro de usuarios |
| `/login` | Público | Inicio de sesión |
| `/perfil` | Logueado | Datos del usuario y cierre de sesión |
| `/mis-pedidos` | Logueado | Pedidos del usuario |
| `/admin/crear-producto` | Administrador | Alta de producto |
| `/admin/editar-producto/:id` | Administrador | Edición de producto |
| `*` | Público | Página 404 |

---

## API

| Método | Ruta | Acceso | Descripción | Respuestas |
| --- | --- | --- | --- | --- |
| GET | `/` | Público | Mensaje de bienvenida | 200 |
| POST | `/api/auth/registro` | Público | Crea un usuario `cliente` y devuelve `{ token, usuario }` | 201, 400, 409 (email repetido) |
| POST | `/api/auth/login` | Público | Valida las credenciales y devuelve `{ token, usuario }` | 200, 400, 401 |
| GET | `/api/auth/perfil` | Logueado | Usuario del token | 200, 401 |
| GET | `/api/productos` | Público | Listado completo de productos | 200 |
| GET | `/api/productos/:id` | Público | Un producto por `_id` | 200, 400 (id inválido), 404 |
| POST | `/api/productos` | Administrador | Crea un producto | 201, 400, 401, 403 |
| PUT | `/api/productos/:id` | Administrador | Actualiza un producto | 200, 400, 401, 403, 404 |
| DELETE | `/api/productos/:id` | Administrador | Elimina un producto | 200, 400, 401, 403, 404 |
| POST | `/api/pedidos` | Logueado | Crea un pedido con `{ items: [{ producto, cantidad }] }`; el total lo calcula el servidor | 201, 400, 401, 404 |
| GET | `/api/pedidos` | Logueado | Pedidos del usuario, del más nuevo al más viejo | 200, 401 |

Las rutas protegidas esperan el header `Authorization: Bearer <token>`. Si falta, es inválido o venció, la API responde 401; si el usuario no es administrador en una ruta de administrador, 403. Los errores responden `{ "mensaje": "..." }`. Hay ejemplos de cada endpoint en [`backend/README.md`](backend/README.md).

---

## Flujo de trabajo

Cada tarea se desarrolla en una rama propia (`feat/...`, `fix/...`, `chore/...`) y se integra a `main` mediante Pull Request.
