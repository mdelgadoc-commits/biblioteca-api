const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'secreto_biblioteca_demo_2026';

app.use(cors());
app.use(express.json());

// Usuarios de prueba
const USUARIOS = [
  { id: 1, email: 'admin@demo.com', password: '123', nombre: 'Administrador' },
  { id: 2, email: 'alumno@demo.com', password: '123', nombre: 'Estudiante' }
];

// Enlaces de Google Drive de prueba
const RECURSOS_DRIVE = [
  {
    id: 1,
    titulo: 'Guía de Biología Celular',
    categoria: 'Biología',
    descripcion: 'Manual introductorio sobre estructura y función celular.',
    driveUrl: 'https://drive.google.com/drive/my-drive'
  },
  {
    id: 2,
    titulo: 'Atlas de Anatomía y Fisiología',
    categoria: 'Ciencias',
    descripcion: 'Láminas ilustrativas y esquemas de sistemas del cuerpo.',
    driveUrl: 'https://drive.google.com/drive/my-drive'
  },
  {
    id: 3,
    titulo: 'Compendio de Genética Molecular',
    categoria: 'Genética',
    descripcion: 'Apuntes sobre ADN, ARN y síntesis de proteínas.',
    driveUrl: 'https://drive.google.com/drive/my-drive'
  }
];

// Middleware que exige y valida el Bearer Token
const verificarBearerToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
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

// Servicio de Login (Entrega el JWT)
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const usuario = USUARIOS.find(u => u.email === email && u.password === password);

  if (!usuario) {
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
  }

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

// Servicio protegido (Requiere Bearer Token)
app.get('/api/libros', verificarBearerToken, (req, res) => {
  res.json({
    usuario: req.usuario,
    recursos: RECURSOS_DRIVE
  });
});

app.listen(PORT, () => {
  console.log(`✅ Backend listo en http://localhost:${PORT}`);
});
