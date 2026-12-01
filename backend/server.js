import app from './app.js';
import { connectToDatabase } from './database.js';

const port = Number(process.env.PORT) || 5001;

async function start() {
  await connectToDatabase();
  const server = app.listen(port, () => {
    console.log(`ANTICOPIA Express server listening on port ${port}`);
  });
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`ANTICOPIA backend failed to start: port ${port} is already in use. Set PORT to an available port and update VITE_API_BASE_URL to match.`);
    } else {
      console.error('ANTICOPIA backend failed to start:', error.message);
    }
    process.exitCode = 1;
  });
}

start().catch((error) => {
  console.error('ANTICOPIA backend failed to start:', error.message);
  process.exitCode = 1;
});
