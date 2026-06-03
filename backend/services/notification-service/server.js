import 'dotenv/config';
import { createMicroservice } from '../../shared/createService.js';
import { connectDatabase } from '../../shared/lib/db.js';
import notificationRoutes from '../../src/routes/notifications.routes.js';

const PORT = process.env.PORT || 8086;
const app = createMicroservice({
  serviceName: 'notification-service',
  mountPath: '/api/v1/notifications',
  router: notificationRoutes,
});

connectDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`notification-service → http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
