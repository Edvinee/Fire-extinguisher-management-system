import 'dotenv/config';
import { createMicroservice } from '../../shared/createService.js';
import { connectDatabase } from '../../shared/lib/db.js';
import reportRoutes from '../../src/routes/reports.routes.js';

const PORT = process.env.PORT || 8085;
const app = createMicroservice({
  serviceName: 'reporting-service',
  mountPath: '/api/v1/reports',
  router: reportRoutes,
});

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`reporting-service → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
