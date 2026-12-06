require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const pool = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const adminRoutes = require('./routes/admin.routes');
const profileRoutes = require('./routes/profile.routes');
const scoreRoutes = require('./routes/score.routes');
const preferenceRoutes = require('./routes/preference.routes');
const recommendationRoutes = require('./routes/recommendation.routes');
const majorRoutes = require('./routes/major.routes');
const subjectRoutes = require('./routes/subject.routes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/scores', scoreRoutes);
app.use('/api/preferences', preferenceRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/majors', majorRoutes);
app.use('/api/subjects', subjectRoutes);

app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'Application is running' });
});

app.get('/api/health/db', async (_req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ success: true, message: 'Database connected successfully', time: result.rows[0].now });
    } catch (error) {
        console.error('[db-health] PostgreSQL connection error:', error.code || error.message);
        res.status(503).json({ success: false, message: 'Database connection failed' });
    }
});

const frontendDist = path.resolve(__dirname, '../../frontend/major-recommendation-frontend/dist');
const frontendIndex = path.join(frontendDist, 'index.html');
if (fs.existsSync(frontendIndex)) {
    app.use(express.static(frontendDist));
    app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => res.sendFile(frontendIndex));
} else {
    app.get('/', (_req, res) => res.json({ success: true, message: 'Major Recommendation API is running!' }));
}

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
});
