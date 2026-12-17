import './env.js';
import app from './app.js';
import { initializeDatabase } from './db.js';
import { startFollowUpWorker } from './services/followUpWorker.service.js';

const port = Number(process.env.PORT || 4000);

async function startServer() {
  try {
    await initializeDatabase();
  } catch (error) {
    console.error('Database schema initialization failed. Check DATABASE_URL and ensure the database user can create tables.', error);
    process.exitCode = 1;
    return;
  }

  app.listen(port, () => {
    console.log(`JAC lead service listening on ${port}`);
    startFollowUpWorker();
  });
}

void startServer();
