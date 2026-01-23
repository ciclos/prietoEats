# Contexto del Proyecto: PrietoEats 🍽️

## 📌 Descripción General

**PrietoEats** es una aplicación web de gestión y reserva de platos para un restaurante. Permite a los chefs registrar platos, crear ofertas especiales y visualizar de forma interactiva las combinaciones de platos con descuentos aplicables.

**Estado:** Migrado completamente de Pug a HTML + JavaScript
**Versión:** 1.0.0
**Última Actualización:** 23 de enero de 2026

---

## 🛠️ Stack Tecnológico

### Backend
- **Framework:** Express.js 4.18.2
- **Runtime:** Node.js
- **Gestor de Sesiones:** express-session 1.18.2 (24 horas de expiración)
  "dependencies": {
    "body-parser": "^1.20.2",
    "express": "^4.18.2",
    "express-session": "^1.18.2",
    "multer": "^1.4.5-lts.1",
    "sqlite3": "^5.1.6"
  },

### Frontend
- **Estructura:** HTML5
- **Estilos:** Bootstrap 5.3.0
- **Scripting:** Vanilla JavaScript (Fetch API)
- **Interactividad:** Modales Bootstrap, drag-and-drop eventos

### Almacenamiento
- **Base de Datos:** SQLite 3 (sqlite3 npm package)
- **Archivo DB:** /database.db (en la raíz del proyecto)
- **Uploads:** /public/uploads/ (imágenes de platos)

---

## 📂 Estructura del Proyecto

```
prietoEats/
├── app.js                          # Servidor Express principal
├── package.json                    # Dependencias del proyecto
├── README.md                       # Documentación
├── project_Context.md              # Este archivo
├── agent.md                        # Instrucciones para interacciones
│
├── public/                         # Archivos estáticos
│   ├── inicio.html                 # Página pública (ofertas sin login)
│   ├── login.html                  # Página de autenticación
│   ├── platos.html                 # Dashboard: gestión de platos
│   ├── ofertas.html                # Gestión de ofertas
│   ├── crear-oferta-visual.html    # Constructor visual drag-and-drop
│   ├── layout.html                 # Layout base (referencia)
│   │
│   ├── css/
│   │   └── style.css               # Estilos personalizados
│   │
│   └── uploads/                    # Carpeta para imágenes de platos
│       └── [imágenes subidas]
│
└── .gitignore                      # Archivos ignorados por git
```

---

## 🔐 Sistema de Autenticación

### Usuarios Predefinidos

| Usuario | Contraseña | Rol | Acceso |
|---------|-----------|-----|--------|
| `cocinero` | `123456` | cocinero | Dashboard completo |
| `admin` | `admin123` | admin | (Reservado para futuro) |

### Sesión
- **Tipo:** express-session
- **Duración:** 24 horas
- **Almacenamiento:** En memoria (memoria del servidor)
- **Atributos:** `req.session.usuario`, `req.session.rol`

---

## 🎯 Rutas Principales

### Rutas Públicas
```
GET  /                    → Página inicio (ofertas)
GET  /login              → Página login
POST /login              → Procesar login
GET  /logout             → Cerrar sesión
```

### Rutas Protegidas (Requieren rol 'cocinero')
```
GET  /platos                    → Dashboard de platos (HTML)
POST /agregar-plato             → Crear nuevo plato (JSON)
GET  /editar/:id                → Obtener plato para editar (JSON)
POST /editar/:id                → Actualizar plato (JSON)
POST /eliminar/:id              → Eliminar plato
GET  /ofertas                   → Página gestión ofertas (HTML)
POST /crear-oferta              → Crear nueva oferta (JSON)
GET  /crear-oferta-visual       → Constructor visual (HTML)
```

### Rutas API (JSON)
```
GET  /api/platos                → Listar todos los platos
GET  /api/ofertas               → Listar todas las ofertas
```

---

## 📊 Modelos de Datos

### Plato
```javascript
{
  id: number,           // ID único (auto-incrementado)
  nombre: string,       // Nombre del plato
  descripcion: string,  // Descripción
  precio: number,       // Precio en unidades monetarias
  foto: string         // Ruta a la imagen (/uploads/...)
}
```

### Oferta
```javascript
{
  id: number,           // ID único (auto-incrementado)
  nombre: string,       // Nombre de la oferta
  descripcion: string,  // Descripción
  descuento: number,    // Porcentaje de descuento (0-100)
  platosIncluidos: [    // Array de IDs de platos
    {
      id: number,
      nombre: string,
      precioOriginal: number,
      precioConDescuento: number
    }
  ],
  precioTotal: number,           // Precio final con descuento
  precioTotalSinDescuento: number // Precio sin descuento
}
```

---

## 🚀 Funcionalidades Principales

### 1. Gestión de Platos
- ✅ Crear platos con nombre, descripción, precio e imagen
- ✅ Editar platos existentes
- ✅ Eliminar platos
- ✅ Subir imágenes (multer)
- ✅ Listar platos en modal Bootstrap
- ✅ Validación de campos requeridos

### 2. Gestión de Ofertas
- ✅ Crear ofertas con múltiples platos
- ✅ Aplicar descuentos porcentuales
- ✅ Cálculo automático de precios
- ✅ Visualización de ahorros

### 3. Constructor Visual Drag-and-Drop
- ✅ Arrastra platos desde panel izquierdo
- ✅ Suelta en zona derecha
- ✅ Actualización en tiempo real de totales
- ✅ Cálculo dinámico de descuentos

### 4. Interfaz Responsiva
- ✅ Bootstrap 5 (mobile-first)
- ✅ Modales para formularios
- ✅ Tarjetas (cards) para visualización
- ✅ Navegación intuitiva

---

## ⚙️ Configuración Importante

### Multer (Carga de Archivos)
```javascript
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'public/uploads/'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
```

### Express Static
```javascript
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
```

### View Engine
Se utilizaba Pug anteriormente. Ahora la aplicación utiliza HTML estático con `sendFile()` y JavaScript del lado del cliente.

---

## 🔄 Flujo de Trabajo

### 1. Acceso Público
1. Usuario accede a `/`
2. Ve lista de ofertas actuales (fetched de `/api/ofertas`)
3. Puede ver detalles pero no modificar
4. Botón "Iniciar Sesión" dirige a `/login`

### 2. Login
1. Usuario ingresa credenciales en `/login`
2. POST a `/login` valida contra array `usuarios`
3. Si es válido: crea sesión y redirige a `/platos`
4. Si falla: muestra error en HTML

### 3. Dashboard de Platos
1. Chef ve lista de platos (fetched de `/api/platos`)
2. Modal para agregar nuevo plato
3. POST `/agregar-plato` con FormData (incluye foto)
4. Platos se agrega a array `platos[]`

### 4. Crear Oferta
1. Chef accede a `/ofertas` o `/crear-oferta-visual`
2. **Método 1:** Selecciona checkboxes en `/ofertas`
3. **Método 2:** Drag-and-drop en `/crear-oferta-visual`
4. Especifica descuento %
5. POST `/crear-oferta` crea la oferta
6. Oferta se agrega a array `ofertas[]`

---

## 🐛 Limitaciones Actuales

⚠️ **IMPORTANTE:**
- ✅ Base de datos SQLite - Datos PERSISTEN al reiniciar
- ✅ Las sesiones se mantienen durante la ejecución
- ✅ Las imágenes subidas quedan en /uploads/
- ⚠️ Las sesiones se pierden al reiniciar (usar Redis para producción)

### Para Producción
Se recomienda implementar:
1. Sistema de sesiones persistente (Redis)
2. Almacenamiento de imágenes en la nube (S3, Cloudinary)
3. Validación más robusta
4. Autenticación más segura (JWT, bcrypt)
5. Backups automáticos de base de datos

---

## 📝 Archivos HTML Principales

### inicio.html
- Página pública
- Fetcha `/api/ofertas`
- Muestra ofertas en grid con Bootstrap
- Botón de login

### login.html
- Formulario de autenticación
- Credenciales de prueba mostradas
- POST a `/login`
- Manejo de errores inline

### platos.html
- Dashboard de platos
- Modal para agregar platos
- Tabla/grid de platos existentes
- Carga imágenes vía multer
- Botón para crear ofertas

### ofertas.html
- Lista de ofertas
- Modal para crear oferta
- Checkboxes para seleccionar platos
- Input para descuento %
- Cálculo de precios en tiempo real

### crear-oferta-visual.html
- Interfaz drag-and-drop avanzada
- Panel izquierdo: platos disponibles
- Panel derecho: zona de drop
- Totales y descuentos en vivo
- Botones Clear/Create

---

## 🚀 Comandos Útiles

### Desarrollo
```bash
npm run dev          # Inicia con nodemon (auto-reload)
npm start            # Inicia servidor normal
```

### Instalación
```bash
npm install          # Instala dependencias
```

### Limpieza
```bash
rm -rf node_modules
npm install
```

---

## 🔍 Variables Globales en app.js

```javascript
// Base de datos SQLite
const db = new sqlite3.Database('./database.db');

// Inicialización de tablas (ejecutadas al iniciar)
// - usuarios (id, usuario, password, rol)
// - platos (id, nombre, descripcion, precio, foto)
// - ofertas (id, nombre, descripcion, descuento)
// - ofertas_platos (oferta_id, plato_id)
```

---

## 📱 Responsive Design

- ✅ Mobile: Pantallas < 576px
- ✅ Tablet: 576px - 991px
- ✅ Desktop: > 992px
- ✅ Bootstrap Grid System (12 columnas)
- ✅ Flex utilities para centering

---

## 🔄 Flujo de Sesión

```
Cliente                          Servidor
   |                               |
   |--- GET /login ------------->  |
   |<--- HTML login page ---------|
   |
   |--- POST /login ------------->  |
   |     (usuario, password)         |
   |                               |
   |     Valida credenciales       |
   |     Crea session              |
   |                               |
   |<--- Redirect /platos --------|
   |
   |--- GET /platos ------------>  |
   |<--- HTML + verificarCocinero |
   |
   |--- Fetch /api/platos ----->  |
   |<--- JSON array platos ------|
```

---

## ✨ Características Implementadas

- ✅ Autenticación con sesiones
- ✅ Gestión CRUD de platos
- ✅ Gestión de ofertas
- ✅ Carga de imágenes
- ✅ Interfaz responsiva
- ✅ Modales interactivos
- ✅ Drag-and-drop
- ✅ Cálculo de descuentos
- ✅ API JSON para frontend
- ✅ Middleware de protección
- ✅ Sin dependencia de Pug

---

## 🎓 Tecnologías Futuras

Consideradas para mejoras:
- MongoDB/PostgreSQL para persistencia
- Redis para sesiones
- JWT para autenticación stateless
- Socket.io para actualizaciones en tiempo real
- Vue.js/React para interfaz más compleja
- Testing con Jest/Mocha
- Docker para deployment

---

## 📞 Notas Importantes

1. **NO es persistente** - Todos los datos son en memoria
2. **Imágenes:** Se guardan en `/public/uploads/`
3. **Sesiones:** Expiran en 24 horas o al reiniciar servidor
4. **CORS:** No configurado (app local)
5. **HTTPS:** No configurado (desarrollo)
6. **Rate limiting:** No implementado

---

**Última revisión:** 23 de enero de 2026
**Autor:** Ciclos Development Team
