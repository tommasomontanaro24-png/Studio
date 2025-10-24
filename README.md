# Consulente del Lavoro SaaS

Un sistema completo e professionale per la gestione delle risorse umane e delle buste paga, progettato specificamente per studi italiani di consulenza del lavoro.

## 🎯 Obiettivo

Fornire una piattaforma SaaS completa che assista i consulenti del lavoro nelle loro attività quotidiane, offrendo:
- Gestione multi-tenant di aziende clienti
- Calcolo automatico delle buste paga
- Monitoraggio presenze e assenze
- Gestione documentale e firme digitali
- Adempimenti normativi (UNIEMENS, F24, CU, 770)
- AI assistiva per anomalie e suggerimenti
- Portale clienti dedicato

## 🚀 Caratteristiche Principali

### Moduli Lato Studio
- **Anagrafiche**: Complete gestione di aziende, dipendenti e CCNL
- **Presenze**: Importazione dati e registrazione web con validazioni
- **Paghe**: Motore di calcolo con supporto CCNL (Commercio, Metalmeccanico, Turismo, Edilizia)
- **Adempimenti**: Generazione file per UNIEMENS, F24, CU, 770
- **Contratti & Lettere**: Template personalizzabili per ogni esigenza
- **Dashboard & KPI**: Analytics completi con grafici interattivi
- **Calendario Scadenze**: Notifiche automatiche per adempimenti
- **Documenti & Firme**: Repository documentale con conservazione a norma
- **Messaggistica**: Sistema di ticket tra studio e aziende

### Moduli Lato Azienda
- **Portale Sicuro**: Accesso differenziato per ruoli HR e dipendenti
- **Upload Presenze**: Interfaccia web e importazione XLS
- **Download Documenti**: Cedolini, prospetti costi, lettere
- **Dashboard Azienda**: KPI base e statistiche
- **Comunicazioni**: Sistema messaggi con lo studio

### AI Assistiva
- **Rilevazione Anomalie**: Outlier in presenze, stipendi, straordinari
- **Suggerimenti Contrattuali**: Clausole consigliate basate su profilo
- **Monitor Normativo**: Alert su novità legislative

### Abbonamenti & Fatturazione
- **Stripe Integration**: Piani Starter/Pro con metriche chiare
- **Free Trial**: 14 giorni di prova gratuita
- **Fatturazione Italiana**: Gestione IVA e ricevute
- **Dunning Management**: Recupero pagamenti mancati

## 🛠️ Stack Tecnologico

### Backend
- **Node.js** con Express.js
- **PostgreSQL** con Prisma ORM
- **Redis** per caching e sessioni
- **JWT** per autenticazione
- **Stripe** per pagamenti
- **BullMQ** per job queue
- **Winston** per logging

### Frontend
- **React 18** con Hooks
- **React Router** per navigazione
- **React Query** per state management
- **Chart.js** per visualizzazioni
- **Tailwind CSS** per styling
- **React Hook Form** per form

### Infrastruttura
- **Docker** per containerizzazione
- **Nginx** come reverse proxy
- **MinIO** per storage S3-compatible
- **Prometheus + Grafana** per monitoring

## 📁 Struttura del Progetto

```
consulente-lavoro-saas/
├── backend/                 # API Backend
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── models/         # Data models
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Express middleware
│   │   └── utils/          # Utility functions
│   ├── prisma/             # Database schema e migrations
│   └── tests/              # Unit tests
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── hooks/          # Custom hooks
│   │   └── context/        # React contexts
│   └── public/             # Static assets
├── infra/                  # Infrastructure as Code
│   ├── terraform/          # Terraform configurations
│   └── kubernetes/         # K8s manifests
├── docs/                   # Documentazione
├── scripts/                # Utility scripts
└── tests/                  # Integration tests
```

## 🚦 Avvio Rapido

### Prerequisiti
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker e Docker Compose (opzionale)

### Installazione Locale

1. **Clone del repository**
   ```bash
   git clone https://github.com/your-org/consulente-lavoro-saas.git
   cd consulente-lavoro-saas
   ```

2. **Installazione dipendenze**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

3. **Configurazione ambiente**
   ```bash
   # Backend .env
   DATABASE_URL="postgresql://user:password@localhost:5432/consulente_lavoro_db"
   JWT_SECRET="your-super-secret-jwt-key"
   STRIPE_SECRET_KEY="sk_test_your_stripe_key"
   REDIS_URL="redis://localhost:6379"
   ```

4. **Database setup**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Avvio sviluppo**
   ```bash
   # Backend (porta 5000)
   npm run dev
   
   # Frontend (porta 3000)
   cd frontend
   npm start
   ```

### Docker Compose (Raccomandato)

```bash
# Avvio completo con un comando
docker-compose up -d

# Stop
docker-compose down

# Logs
docker-compose logs -f
```

## 🔐 Credenziali Demo

### Studio Admin
- **Email**: `admin@studio-demo.it`
- **Password**: `admin123`

### Ruoli Disponibili
- **ADMIN**: Amministratore Studio (accesso completo)
- **OPERATOR**: Operatore Studio (accesso limitato)
- **HR_COMPANY**: Referente HR Azienda (portale azienda)
- **EMPLOYEE**: Dipendente (accesso base)

## 📊 Piani di Abbonamento

### Starter - €29/mese
- Fino a 3 aziende clienti
- Fino a 50 dipendenti
- Gestione presenze base
- Calcolo buste paga
- Supporto email

### Professional - €79/mese
- Fino a 10 aziende clienti
- Fino a 200 dipendenti
- Report avanzati
- API integrations
- Supporto prioritario

### Enterprise - €199/mese
- Aziende illimitate
- Dipendenti illimitati
- Custom branding
- Supporto 24/7
- SLA garantito

## 🧪 Testing

```bash
# Unit tests backend
cd backend
npm test

# Test coverage
npm run test:coverage

# Integration tests
cd ../tests
npm test
```

## 🚀 Deploy

### Deploy PaaS (Vercel + Railway)

1. **Backend su Railway**
   ```bash
   railway login
   railway init
   railway up
   ```

2. **Frontend su Vercel**
   ```bash
   vercel login
   vercel --prod
   ```

### Deploy AWS (ECS + RDS + S3)

```bash
# Setup infrastruttura
cd infra/terraform
terraform init
terraform plan
terraform apply

# Deploy applicazioni
aws ecs update-service --cluster consulente-cluster --service backend --force-new-deployment
```

## 🔧 Configurazione Produzione

### Variabili d'Ambiente Obbligatorie

```env
# Database
DATABASE_URL="postgresql://..."

# Security
JWT_SECRET="change-this-in-production"
CORS_ORIGIN="https://yourdomain.com"

# Stripe
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email
EMAIL_HOST="smtp.gmail.com"
EMAIL_USER="your-email"
EMAIL_PASS="your-app-password"

# Storage
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_S3_BUCKET="consulente-lavoro-files"

# Monitoring
SENTRY_DSN="https://..."
```

## 📚 Documentazione

- **[Manuale Utente](docs/manuali/manuale-utente.md)** - Guida completa per utenti
- **[Manuale Tecnico](docs/manuali/manuale-tecnico.md)** - Documentazione tecnica
- **[API Reference](docs/api/README.md)** - Specifiche API REST
- **[Architettura](docs/architettura.md)** - Diagrammi e design patterns

## 🤝 Contributi

1. Fork del repository
2. Creare feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit delle modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Aprire Pull Request

## 📝 Licenza

Questo progetto è proprietario e riservato esclusivamente ai clienti dello studio.

## 👥 Supporto

- **Email**: support@consulente-lavoro-saas.it
- **Telefono**: +39 02 1234567
- **Documentation**: [https://docs.consulente-lavoro-saas.it](https://docs.consulente-lavoro-saas.it)
- **Status Page**: [https://status.consulente-lavoro-saas.it](https://status.consulente-lavoro-saas.it)

## 🔒 Sicurezza

- Autenticazione a due fattori (2FA)
- Crittografia dati sensibili
- Audit logging completo
- Conformità GDPR
- Backup automatici giornalieri

## 🎯 Roadmap

- [ ] Integrazione con software contabilità
- [ ] Mobile app per dipendenti
- [ ] Firma digitale avanzata
- [ ] Report personalizzabili
- [ ] Multi-lingua (EN, DE, FR)

---

**Consulente del Lavoro SaaS** - Semplifica la gestione del personale, rispetta le scadenze, cresci il tuo studio.