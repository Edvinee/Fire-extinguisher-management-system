import 'dotenv/config';
import { createMicroservice } from '../../shared/createService.js';
import { connectDatabase } from '../../shared/lib/db.js';
import extinguisherRoutes from '../../src/routes/extinguishers.routes.js';

const PORT = process.env.PORT || 8083;
const app = createMicroservice({
  serviceName: 'extinguisher-service',
  mountPath: '/api/v1/extinguishers',
  router: extinguisherRoutes,
});

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`extinguisher-service → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
