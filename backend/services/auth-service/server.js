import 'dotenv/config';
import { createMicroservice } from '../../shared/createService.js';
import { connectDatabase } from '../../shared/lib/db.js';
import authRoutes from '../../src/routes/auth.routes.js';

const PORT = process.env.PORT || 8081;
const app = createMicroservice({
  serviceName: 'auth-service',
  mountPath: '/api/v1/auth',
  router: authRoutes,
});

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`auth-service → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
