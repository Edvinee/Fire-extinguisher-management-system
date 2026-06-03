import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase } from '../../shared/lib/db.js';
import inspectionRoutes from '../../src/routes/inspections.routes.js';
import maintenanceRoutes from '../../src/routes/maintenance.routes.js';

const PORT = process.env.PORT || 8084;
const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ success: true, service: 'inspection-service', status: 'UP' });
});

app.use('/api/v1/inspections', inspectionRoutes);
app.use('/api/v1/maintenance', maintenanceRoutes);

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`inspection-service → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
