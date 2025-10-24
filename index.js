const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { PrismaClient } = require('@prisma/client');
const cron = require('node-cron');
const winston = require('winston');

// Import routes
const authRoutes = require('./controllers/auth');
const userRoutes = require('./controllers/users');
const companyRoutes = require('./controllers/companies');
const employeeRoutes = require('./controllers/employees');
const payrollRoutes = require('./controllers/payroll');
const attendanceRoutes = require('./controllers/attendance');
const documentRoutes = require('./controllers/documents');
const notificationRoutes = require('./controllers/notifications');
const stripeRoutes = require('./controllers/stripe');

// Import services
const { startCronJobs } = require('./services/cronService');
const { anomalyDetectionService } = require('./services/anomalyDetectionService');

const app = express();
const prisma = new PrismaClient();

// Logger configuration
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/stripe', stripeRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(500).json({ 
    error: 'Errore interno del server',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Si è verificato un errore'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Risorsa non trovata' });
});

const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  logger.info(`Server avviato sulla porta ${PORT}`);
  
  // Start cron jobs
  startCronJobs();
  
  // Initialize anomaly detection
  anomalyDetectionService.initialize();
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM ricevuto, chiusura gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

module.exports = app;