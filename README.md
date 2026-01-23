# PrietoEats - Aplicación de Reserva de Platos

Aplicación web para registrar y gestionar platos y ofertas de un restaurante. Construida con Express.js, SQLite, HTML5 y Bootstrap 5.

## Características

✅ Registrar platos con nombre, descripción, precio y foto
✅ Gestión de ofertas con descuentos
✅ Constructor visual drag-and-drop para ofertas
✅ Autenticación de chefs
✅ Base de datos SQLite con persistencia
✅ Editar y eliminar platos
✅ Interfaz responsiva con Bootstrap 5
✅ Subida de imágenes

## Requisitos

- Node.js (v14 o superior)
- npm
- SQLite3 (incluido en la dependencia npm sqlite3)

## Instalación

1. Clona o descarga el proyecto en tu máquina
2. Navega a la carpeta del proyecto:
   ```bash
   cd prietoEats
   ```

3. Instala las dependencias:
   ```bash
   npm install
   ```

4. Crea las carpetas necesarias:
   ```bash
   mkdir -p public/uploads
   ```

La base de datos SQLite se creará automáticamente en `database.db`

## Uso

### Modo desarrollo (con auto-recarga):
```bash
npm run dev
```

### Modo producción:
```bash
npm start
```

El servidor se ejecutará en `http://localhost:3000`

## Estructura del Proyecto

```
prietoEats/
├── app.js                 # Archivo principal de la aplicación
├── package.json          # Dependencias del proyecto
├── views/                # Plantillas Pug
│   ├── layout.pug       # Plantilla base
│   ├── index.pug        # Página principal
│   ├── agregar-plato.pug      # Formulario para agregar plato
│   ├── editar-plato.pug       # Formulario para editar plato
│   ├── detalle-plato.pug      # Página de detalles
│   └── error.pug        # Página de error
├── public/              # Archivos estáticos
│   ├── css/
│   │   └── style.css    # Estilos personalizados
│   └── uploads/         # Imágenes subidas
└── README.md            # Este archivo
```

## Endpoints

- `GET /` - Página principal con lista de platos
- `GET /agregar-plato` - Formulario para agregar un nuevo plato
- `POST /agregar-plato` - Guardar un nuevo plato
- `GET /plato/:id` - Ver detalles de un plato
- `GET /editar/:id` - Formulario para editar un plato
- `POST /editar/:id` - Guardar cambios de un plato
- `POST /eliminar/:id` - Eliminar un plato

## Notas

- Los datos se almacenan en memoria (se pierden al reiniciar el servidor)
- Para producción, se recomienda usar una base de datos como MongoDB o PostgreSQL
- Las imágenes se guardan en la carpeta `public/uploads`

## Tecnologías Utilizadas

- **Express.js** - Framework web
- **Pug** - Motor de plantillas
- **Bootstrap 5** - Framework CSS
- **Multer** - Middleware para subida de archivos
- **Body-Parser** - Middleware para parsear datos del formulario

## Autor

Aplicación desarrollada para PrietoEats