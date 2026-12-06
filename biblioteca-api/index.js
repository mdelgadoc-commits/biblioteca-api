const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'secreto_biblioteca_demo_2026';

app.use(cors());
app.use(express.json());

// 1. DATOS DE PRUEBA (Usuarios y enlaces de Google Drive)
const USUARIOS = [
  { id: 1, email: 'admin@demo.com', password: '123', nombre: 'Administrador' },
  { id: 2, email: 'alumno@demo.com', password: '123', nombre: 'Estudiante' }
];

const RECURSOS_DRIVE = [
  {
    id: 1,
    titulo: 'Guía de Biología Celular',
    categoria: 'Biología',
    descripcion: 'Manual introductorio sobre estructura y función celular.',
    driveUrl: 'https://drive.google.com/file/d/1db2CdhvXXT-NpbOBMNsoiDXk7QQ13lxS/view?usp=drive_link' // <-- Pon aquí tus enlaces reales de Drive
  },
  {
    id: 2,
    titulo: 'Atlas de Anatomía Tejidos',
    categoria: 'Ciencias',
    descripcion: 'Láminas ilustrativas y esquemas de tejidos.',
    driveUrl: 'https://drive.google.com/file/d/1BsjEg0icAfYh8rH1abwOUghxV03c9WqC/view?usp=drive_link'
  },
  {
    id: 3,
    titulo: 'Teorias sobre el origen de la vida',
    categoria: 'Biologia',
    descripcion: 'Apuntes sobre el origen de la vida.',
    driveUrl: 'https://drive.google.com/file/d/123-idwaZ_-t5RV1cP7hjnCwRgWWFMaev/view?usp=drive_link'
  }
];

// 2. MIDDLEWARE DE VERIFICACIÓN (Bearer Token)
const verificarBearerToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Formato esperado: "Bearer eyJhbGciOiJIUzI1NiIs..."
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ mensaje: 'Acceso denegado: Falta el Bearer Token.' });
  }

  jwt.verify(token, JWT_SECRET, (err, usuarioDecodificado) => {
    if (err) {
      return res.status(403).json({ mensaje: 'Token inválido o expirado.' });
    }
    req.usuario = usuarioDecodificado;
    next();
  });
};

// 3. SERVICIO DE LOGIN (Genera el JWT)
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const usuario = USUARIOS.find(u => u.email === email && u.password === password);

  if (!usuario) {
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
  }

  // Crear el JWT válido por 2 horas
  const token = jwt.sign(
    { id: usuario.id, email: usuario.email, nombre: usuario.nombre },
    JWT_SECRET,
    { expiresIn: '2h' }
  );

  res.json({
    mensaje: 'Autenticación exitosa',
    token,
    usuario: { nombre: usuario.nombre, email: usuario.email }
  });
});

// 4. SERVICIO PROTEGIDO (Devuelve los enlaces de Drive solo si hay Bearer Token)
app.get('/api/libros', verificarBearerToken, (req, res) => {
  res.json({
    usuario: req.usuario,
    recursos: RECURSOS_DRIVE
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});