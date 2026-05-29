import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes.js';
import routeRoutes from './routes/routes.routes.js';
import stopRoutes from './routes/stops.routes.js';
import busRoutes from './routes/buses.routes.js';
import favoritesRoutes from './routes/favorites.routes.js';
import alertsRoutes from './routes/alerts.routes.js';


const app = express();

// Middlewares
app.use(cors());
app.use(express.json()); // Crucial para que Express entienda los JSON que envía el celular
app.use(morgan('dev'));  // Muestra las peticiones que van llegando en la consola

// Rutas base de la API
app.use('/api/auth', authRoutes);
// Rutas Favoritas Agregadas Por VELEZ

//comentar rutas
app.use('/api/favorites', favoritesRoutes);

app.use('/api/routes', routeRoutes);

app.use('/api/stops', stopRoutes);

app.use('/api/buses', busRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API de OnlyBus funcionando correctamente.' });
});

// Alerta de rutas (VELEZ)
app.use('/api/alerts', alertsRoutes);

export default app;