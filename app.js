const express = require('express');
const path = require('path');
const multer = require('multer');
const bodyParser = require('body-parser');
const session = require('express-session');

const app = express();

// Configuración de vistas - Usar HTML directamente
app.set('view engine', 'html');
app.engine('html', (filepath, options, callback) => {
  const fs = require('fs');
  fs.readFile(filepath, (err, content) => {
    if (err) return callback(err);
    return callback(null, content.toString());
  });
});
app.set('views', path.join(__dirname, 'public'));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de sesiones
app.use(session({
  secret: 'prietoEats-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24 horas
}));

// Configuración de multer para subir imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'public/uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Base de datos simulada (en memoria)
let platos = [
  {
    id: 1,
    nombre: 'Paella Valenciana',
    descripcion: 'Deliciosa paella con arroz, azafrán, pollo, conejo y verduras frescas. Un clásico de la cocina española.',
    precio: 28.50,
    foto: 'https://images.pexels.com/photos/5639736/pexels-photo-5639736.jpeg?auto=compress&cs=tinysrgb&w=400'
  },
  {
    id: 2,
    nombre: 'Ceviche Peruano',
    descripcion: 'Pescado fresco marinado en limón con cebolla roja, cilantro y ají. Servido con camote y choclo.',
    precio: 24.99,
    foto: 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=400'
  },
  {
    id: 3,
    nombre: 'Tacos al Pastor',
    descripcion: 'Tacos tradicionales mexicanos con carne de cerdo marinada en achiote, piña y cebolla caramelizada.',
    precio: 18.50,
    foto: 'https://images.pexels.com/photos/3535383/pexels-photo-3535383.jpeg?auto=compress&cs=tinysrgb&w=400'
  },
  {
    id: 4,
    nombre: 'Risotto de Champiñones',
    descripcion: 'Risotto cremoso de arroz arborio con champiñones, queso parmesano y vino blanco.',
    precio: 22.00,
    foto: 'https://images.pexels.com/photos/3915857/pexels-photo-3915857.jpeg?auto=compress&cs=tinysrgb&w=400'
  },
  {
    id: 5,
    nombre: 'Falafel con Hummus',
    descripcion: 'Bolas crujientes de garbanzos fritos acompañadas de hummus casero, pan pita y ensalada fresca.',
    precio: 16.00,
    foto: 'https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=400'
  },
  {
    id: 6,
    nombre: 'Sushi Variado',
    descripcion: 'Selección de rollos de sushi con salmón, atún, aguacate y vegetales frescos. Incluye salsa de soya y wasabi.',
    precio: 26.50,
    foto: 'https://images.pexels.com/photos/2098143/pexels-photo-2098143.jpeg?auto=compress&cs=tinysrgb&w=400'
  }
];
let idCounter = 7;

// Base de datos de ofertas
let ofertas = [];
let ofertaIdCounter = 1;

// Base de datos de usuarios
const usuarios = [
  { id: 1, usuario: 'cocinero', password: '123456', rol: 'cocinero' },
  { id: 2, usuario: 'admin', password: 'admin123', rol: 'admin' }
];

// Middleware de autenticación
const verificarSesion = (req, res, next) => {
  res.locals.usuarioAutenticado = req.session.usuario;
  res.locals.rol = req.session.rol;
  next();
};

// Middleware para verificar si es cocinero
const verificarCocinero = (req, res, next) => {
  if (!req.session.usuario || req.session.rol !== 'cocinero') {
    return res.status(403).send(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Acceso Denegado</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
      </head>
      <body class="bg-light">
        <div class="container">
          <div class="row justify-content-center my-5">
            <div class="col-md-6">
              <div class="card shadow-lg border-danger">
                <div class="card-body p-5 text-center">
                  <h2 class="text-danger">Acceso Denegado</h2>
                  <p>Se requiere rol de cocinero para acceder a esta sección.</p>
                  <a class="btn btn-primary" href="/login">Ir al Login</a>
                  <a class="btn btn-secondary ms-2" href="/">Volver al Inicio</a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
      </body>
      </html>
    `);
  }
  next();
};

app.use(verificarSesion);

// Rutas
// Página principal - para usuarios no registrados
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/inicio.html'));
});

// Rutas de autenticación
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/login.html'));
});

app.post('/login', (req, res) => {
  const { usuario, password } = req.body;
  const user = usuarios.find(u => u.usuario === usuario && u.password === password);

  if (user) {
    req.session.usuario = user.usuario;
    req.session.rol = user.rol;
    res.redirect('/platos');
  } else {
    res.status(401).send(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Error - Acceso Denegado</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
      </head>
      <body class="bg-light">
        <div class="container">
          <div class="row justify-content-center my-5">
            <div class="col-md-5">
              <div class="card shadow-lg">
                <div class="card-body p-5 text-center">
                  <h2>Error</h2>
                  <p class="text-danger">Usuario o contraseña incorrectos</p>
                  <a class="btn btn-primary" href="/login">Volver al Login</a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
      </body>
      </html>
    `);
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// Página de platos - solo para cocineros
app.get('/platos', verificarCocinero, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/platos.html'));
});

// Página de agregar plato - Redirige a /platos donde está el modal
app.get('/agregar-plato', verificarCocinero, (req, res) => {
  res.redirect('/platos');
});

// Guardar nuevo plato
app.post('/agregar-plato', verificarCocinero, upload.single('foto'), (req, res) => {
  const { nombre, descripcion, precio } = req.body;
  const foto = req.file ? `/uploads/${req.file.filename}` : '/images/no-image.jpg';

  if (!nombre || !descripcion || !precio) {
    return res.status(400).json({ 
      success: false,
      error: 'Todos los campos son requeridos' 
    });
  }

  const plato = {
    id: idCounter++,
    nombre,
    descripcion,
    precio: parseFloat(precio),
    foto
  };

  platos.push(plato);
  res.json({ 
    success: true, 
    message: 'Plato creado exitosamente',
    plato 
  });
});

// Página de detalles del plato - Devuelve JSON
app.get('/plato/:id', (req, res) => {
  const plato = platos.find(p => p.id === parseInt(req.params.id));
  
  if (!plato) {
    return res.status(404).json({ 
      success: false,
      error: 'Plato no encontrado' 
    });
  }

  res.json(plato);
});

// Eliminar plato
app.post('/eliminar/:id', (req, res) => {
  platos = platos.filter(p => p.id !== parseInt(req.params.id));
  res.redirect('/');
});

// Editar plato - GET devuelve JSON del plato
app.get('/editar/:id', verificarCocinero, (req, res) => {
  const plato = platos.find(p => p.id === parseInt(req.params.id));
  
  if (!plato) {
    return res.status(404).json({ 
      success: false,
      error: 'Plato no encontrado' 
    });
  }

  res.json(plato);
});

app.post('/editar/:id', verificarCocinero, upload.single('foto'), (req, res) => {
  const plato = platos.find(p => p.id === parseInt(req.params.id));
  
  if (!plato) {
    return res.status(404).json({ 
      success: false,
      error: 'Plato no encontrado' 
    });
  }

  plato.nombre = req.body.nombre || plato.nombre;
  plato.descripcion = req.body.descripcion || plato.descripcion;
  plato.precio = parseFloat(req.body.precio) || plato.precio;
  
  if (req.file) {
    plato.foto = `/uploads/${req.file.filename}`;
  }

  res.json({ 
    success: true, 
    message: 'Plato actualizado exitosamente',
    plato 
  });
});

// Rutas de Ofertas
// Página de ofertas - solo para cocineros
app.get('/ofertas', verificarCocinero, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/ofertas.html'));
});

// Página de crear oferta con drag and drop - solo para cocineros
app.get('/crear-oferta-visual', verificarCocinero, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/crear-oferta-visual.html'));
});

// Crear nueva oferta
app.post('/crear-oferta', verificarCocinero, (req, res) => {
  const { nombre, descripcion, descuento, platoIds } = req.body;
  const platosSeleccionados = Array.isArray(platoIds) ? platoIds : (platoIds ? [platoIds] : []);

  if (!nombre || !descuento || platosSeleccionados.length === 0) {
    return res.status(400).json({ 
      success: false,
      error: 'Nombre, descuento y al menos un plato son requeridos' 
    });
  }

  const oferta = {
    id: ofertaIdCounter++,
    nombre,
    descripcion,
    descuento: parseFloat(descuento),
    platos: platosSeleccionados.map(id => {
      const plato = platos.find(p => p.id === parseInt(id));
      return plato ? {
        id: plato.id,
        nombre: plato.nombre,
        precioOriginal: plato.precio,
        precioConDescuento: parseFloat((plato.precio * (1 - descuento / 100)).toFixed(2))
      } : null;
    }).filter(p => p !== null)
  };

  ofertas.push(oferta);
  res.json({ 
    success: true, 
    message: 'Oferta creada exitosamente',
    oferta 
  });
});

// Obtener todas las ofertas (para AJAX)
app.get('/api/ofertas', (req, res) => {
  res.json(ofertas);
});

// Obtener todos los platos (para AJAX)
app.get('/api/platos', (req, res) => {
  res.json(platos);
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
