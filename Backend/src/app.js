import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes.js';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json()); // Crucial para que Express entienda los JSON que envía el celular
app.use(morgan('dev'));  // Muestra las peticiones que van llegando en la consola

// Rutas base de la API
app.use('/api/auth', authRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API de OnlyBus funcionando correctamente.' });
});

export default app;