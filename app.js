const express = require('express');
const path = require('path');
const multer = require('multer');
const bodyParser = require('body-parser');
const session = require('express-session');
let sqlite3;
try {
  sqlite3 = require('sqlite3').verbose();
} catch (e) {
  console.warn('⚠️ sqlite3 no está instalado. Funcionando con modo memoria.');
  sqlite3 = null;
}

const app = express();

// Configuración de Base de Datos SQLite (si está disponible)
let db = null;
if (sqlite3) {
  db = new sqlite3.Database('./database.db', (err) => {
    if (err) console.error('Error al conectar a SQLite:', err);
    else console.log('✅ Conectado a SQLite');
  });

  // Crear tablas si no existen
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT UNIQUE,
      password TEXT,
      rol TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS platos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT,
      descripcion TEXT,
      precio REAL,
      foto TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS ofertas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT,
      descripcion TEXT,
      descuento REAL,
      precioTotal REAL,
      precioTotalSinDescuento REAL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS ofertas_platos (
      oferta_id INTEGER,
      plato_id INTEGER,
      FOREIGN KEY(oferta_id) REFERENCES ofertas(id),
      FOREIGN KEY(plato_id) REFERENCES platos(id)
    )`);

    // Insertar usuarios por defecto si no existen
    db.run(`INSERT OR IGNORE INTO usuarios (usuario, password, rol) VALUES ('cocinero', '123456', 'cocinero')`);
    db.run(`INSERT OR IGNORE INTO usuarios (usuario, password, rol) VALUES ('admin', 'admin123', 'admin')`);
  });
} else {
  // Arrays en memoria como fallback
  var usuariosMemory = [
    { id: 1, usuario: 'cocinero', password: '123456', rol: 'cocinero' },
    { id: 2, usuario: 'admin', password: 'admin123', rol: 'admin' }
  ];
  var platosMemory = [];
  var ofertasMemory = [];
}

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

// Insertar platos de ejemplo en la BD si no existen (solo si SQLite está disponible)
if (db) {
  platos.forEach(plato => {
    db.run(`INSERT OR IGNORE INTO platos (id, nombre, descripcion, precio, foto) VALUES (?, ?, ?, ?, ?)`,
      [plato.id, plato.nombre, plato.descripcion, plato.precio, plato.foto],
      (err) => {
        if (err) console.error('Error insertando plato:', err);
      }
    );
  });
} else {
  // Si no SQLite, copiar los platos al array en memoria
  platosMemory = [...platos];
}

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
  
  const loginFail = () => {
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
  };

  if (db) {
    // Usar SQLite
    db.get('SELECT * FROM usuarios WHERE usuario = ? AND password = ?', [usuario, password], (err, row) => {
      if (err || !row) {
        return loginFail();
      }
      
      req.session.usuario = row.usuario;
      req.session.rol = row.rol;
      res.redirect('/platos');
    });
  } else {
    // Usar memoria
    const user = usuariosMemory.find(u => u.usuario === usuario && u.password === password);
    if (user) {
      req.session.usuario = user.usuario;
      req.session.rol = user.rol;
      res.redirect('/platos');
    } else {
      loginFail();
    }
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

  const platoData = {
    nombre,
    descripcion,
    precio: parseFloat(precio),
    foto
  };

  if (db) {
    // SQLite
    db.run('INSERT INTO platos (nombre, descripcion, precio, foto) VALUES (?, ?, ?, ?)',
      [nombre, descripcion, parseFloat(precio), foto],
      function(err) {
        if (err) {
          return res.status(500).json({ success: false, error: 'Error al guardar plato' });
        }
        
        const plato = { id: this.lastID, ...platoData };
        res.json({ 
          success: true, 
          message: 'Plato creado exitosamente',
          plato 
        });
      }
    );
  } else {
    // Memoria
    let maxId = platosMemory.length > 0 ? Math.max(...platosMemory.map(p => p.id)) : 0;
    const plato = { id: maxId + 1, ...platoData };
    platosMemory.push(plato);
    res.json({ 
      success: true, 
      message: 'Plato creado exitosamente',
      plato 
    });
  }
});

// Página de detalles del plato - Devuelve JSON
app.get('/plato/:id', (req, res) => {
  db.get('SELECT * FROM platos WHERE id = ?', [req.params.id], (err, row) => {
    if (err || !row) {
      return res.status(404).json({ 
        success: false,
        error: 'Plato no encontrado' 
      });
    }
    res.json(row);
  });
});

// Eliminar plato
app.post('/eliminar/:id', (req, res) => {
  db.run('DELETE FROM platos WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Error al eliminar' });
    }
    res.redirect('/');
  });
});

// Editar plato - GET devuelve JSON del plato
app.get('/editar/:id', verificarCocinero, (req, res) => {
  db.get('SELECT * FROM platos WHERE id = ?', [req.params.id], (err, row) => {
    if (err || !row) {
      return res.status(404).json({ 
        success: false,
        error: 'Plato no encontrado' 
      });
    }
    res.json(row);
  });
});

app.post('/editar/:id', verificarCocinero, upload.single('foto'), (req, res) => {
  db.get('SELECT * FROM platos WHERE id = ?', [req.params.id], (err, row) => {
    if (err || !row) {
      return res.status(404).json({ 
        success: false,
        error: 'Plato no encontrado' 
      });
    }

    const nombre = req.body.nombre || row.nombre;
    const descripcion = req.body.descripcion || row.descripcion;
    const precio = parseFloat(req.body.precio) || row.precio;
    const foto = req.file ? `/uploads/${req.file.filename}` : row.foto;

    db.run('UPDATE platos SET nombre = ?, descripcion = ?, precio = ?, foto = ? WHERE id = ?',
      [nombre, descripcion, precio, foto, req.params.id],
      function(err) {
        if (err) {
          return res.status(500).json({ success: false, error: 'Error al actualizar' });
        }

        const plato = {
          id: parseInt(req.params.id),
          nombre,
          descripcion,
          precio,
          foto
        };

        res.json({ 
          success: true, 
          message: 'Plato actualizado exitosamente',
          plato 
        });
      }
    );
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

  if (db) {
    // SQLite
    const placeholders = platosSeleccionados.map(() => '?').join(',');
    db.all(`SELECT * FROM platos WHERE id IN (${placeholders})`, platosSeleccionados, (err, rows) => {
      if (err) {
        return res.status(500).json({ success: false, error: 'Error al obtener platos' });
      }

      const precioTotal = rows.reduce((sum, p) => sum + p.precio, 0);
      const precioTotalSinDescuento = precioTotal;
      const precioConDescuento = parseFloat((precioTotal * (1 - descuento / 100)).toFixed(2));

      db.run(
        'INSERT INTO ofertas (nombre, descripcion, descuento, precioTotal, precioTotalSinDescuento) VALUES (?, ?, ?, ?, ?)',
        [nombre, descripcion, parseFloat(descuento), precioConDescuento, precioTotalSinDescuento],
        function(err) {
          if (err) {
            return res.status(500).json({ success: false, error: 'Error al crear oferta' });
          }

          const ofertaId = this.lastID;

          // Insertar relación oferta-platos
          let insertadas = 0;
          platosSeleccionados.forEach(platoId => {
            db.run('INSERT INTO ofertas_platos (oferta_id, plato_id) VALUES (?, ?)',
              [ofertaId, platoId],
              (err) => {
                insertadas++;
                if (insertadas === platosSeleccionados.length) {
                  const oferta = {
                    id: ofertaId,
                    nombre,
                    descripcion,
                    descuento: parseFloat(descuento),
                    platosIncluidos: rows.map(p => ({
                      id: p.id,
                      nombre: p.nombre,
                      precioOriginal: p.precio,
                      precioConDescuento: parseFloat((p.precio * (1 - descuento / 100)).toFixed(2))
                    })),
                    precioTotal: precioConDescuento,
                    precioTotalSinDescuento
                  };

                  res.json({ 
                    success: true, 
                    message: 'Oferta creada exitosamente',
                    oferta 
                  });
                }
              }
            );
          });
        }
      );
    });
  } else {
    // Memoria
    const platosIncluidos = platosSeleccionados.map(id => {
      const plato = platosMemory.find(p => p.id === parseInt(id));
      if (!plato) return null;
      return {
        id: plato.id,
        nombre: plato.nombre,
        precioOriginal: plato.precio,
        precioConDescuento: parseFloat((plato.precio * (1 - descuento / 100)).toFixed(2))
      };
    }).filter(p => p !== null);

    if (platosIncluidos.length === 0) {
      return res.status(400).json({ success: false, error: 'Platos no encontrados' });
    }

    const precioTotal = platosIncluidos.reduce((sum, p) => sum + p.precioOriginal, 0);
    const precioConDescuento = parseFloat((precioTotal * (1 - descuento / 100)).toFixed(2));

    let maxId = ofertasMemory.length > 0 ? Math.max(...ofertasMemory.map(o => o.id)) : 0;
    const oferta = {
      id: maxId + 1,
      nombre,
      descripcion,
      descuento: parseFloat(descuento),
      platosIncluidos,
      precioTotal: precioConDescuento,
      precioTotalSinDescuento: precioTotal
    };

    ofertasMemory.push(oferta);
    res.json({ 
      success: true, 
      message: 'Oferta creada exitosamente',
      oferta 
    });
  }
});

// Obtener todas las ofertas (para AJAX)
app.get('/api/ofertas', (req, res) => {
  if (db) {
    db.all('SELECT * FROM ofertas', (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener ofertas' });
      }
      
      const ofertas = rows || [];
      let procesadas = 0;
      
      if (ofertas.length === 0) {
        return res.json([]);
      }
      
      ofertas.forEach(oferta => {
        db.all('SELECT p.* FROM platos p JOIN ofertas_platos op ON p.id = op.plato_id WHERE op.oferta_id = ?',
          [oferta.id],
          (err, platosOferta) => {
            oferta.platosIncluidos = platosOferta || [];
            procesadas++;
            if (procesadas === ofertas.length) {
              res.json(ofertas);
            }
          }
        );
      });
    });
  } else {
    res.json(ofertasMemory || []);
  }
});

// Obtener todos los platos (para AJAX)
app.get('/api/platos', (req, res) => {
  if (db) {
    db.all('SELECT * FROM platos', (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener platos' });
      }
      res.json(rows || []);
    });
  } else {
    res.json(platosMemory || []);
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
