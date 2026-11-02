const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const parcelleRoutes = require('./routes/parcelle.routes');
const cultureRoutes = require('./routes/culture.routes');
const climatRoutes = require('./routes/climat.routes');
const aiRoutes = require('./routes/ai.routes');
const alerteRoutes = require('./routes/alerte.routes');
const recommandationRoutes = require('./routes/recommandation.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

app.use(cors({ origin: '*', methods: ['GET','POST','PUT','PATCH','DELETE'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json());

app.get('/', (req, res) => res.send('API AGRI-INTEL fonctionne'));

app.use('/api/auth', authRoutes);

app.use('/api/parcelles', parcelleRoutes);

app.use('/api/cultures', cultureRoutes);

app.use('/api/climat', climatRoutes);

app.use('/api/ai', aiRoutes);

app.use('/api/alertes', alerteRoutes);

app.use('/api/recommandations', recommandationRoutes);
app.use('/api/admin', adminRoutes);
module.exports = app;