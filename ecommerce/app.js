const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
require('dotenv').config();
// import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const productRoutes = require('./routes/product');
const braintreeRoutes = require('./routes/braintree');
const orderRoutes = require('./routes/order');

// app
const app = express();

// db
mongoose
    .connect(process.env.DATABASE)
    .then(() => console.log('DB Connected'))
    .catch(err => console.error('DB Connection Error:', err));

// middlewares
app.use(morgan('dev'));

// Deshabilitar bodyParser para multipart/form-data (lo maneja formidable)
app.use((req, res, next) => {
    if (req.headers['content-type'] && req.headers['content-type'].includes('multipart/form-data')) {
        return next();
    }
    bodyParser.json()(req, res, next);
});

app.use((req, res, next) => {
    if (req.headers['content-type'] && req.headers['content-type'].includes('multipart/form-data')) {
        return next();
    }
    bodyParser.urlencoded({ extended: true })(req, res, next);
});

app.use(cookieParser());

// Configurar CORS para permitir conexiones desde cualquier origen
app.use(cors({
    origin: true, // Permitir cualquier origen
    credentials: true // Permitir cookies
}));

// routes middleware
app.use('/api', authRoutes);
app.use('/api', userRoutes);
app.use('/api', productRoutes);
app.use('/api', braintreeRoutes);
app.use('/api', orderRoutes);

const port = process.env.PORT || 8000;

// Escuchar en 0.0.0.0 para permitir conexiones desde otros dispositivos en la red
app.listen(port, '0.0.0.0', () => {
    console.log(`Server is running on port ${port}`);
    console.log(`Accessible from network at http://[your-ip]:${port}`);
});
