import 'dotenv/config';
import { createMicroservice } from '../../shared/createService.js';
import { connectDatabase } from '../../shared/lib/db.js';
import userRoutes from '../../src/routes/users.routes.js';

const PORT = process.env.PORT || 8082;
const app = createMicroservice({
  serviceName: 'user-service',
  mountPath: '/api/v1/users',
  router: userRoutes,
});

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`user-service → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
