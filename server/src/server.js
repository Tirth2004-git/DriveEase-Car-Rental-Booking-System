import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

dotenv.config();

const MAX_PORT_ATTEMPTS = 10;

const listenWithFallback = (initialPort) =>
  new Promise((resolve, reject) => {
    let attempts = 0;
    let currentPort = Number(initialPort);

    const tryListen = () => {
      const server = app.listen(currentPort, () => {
        console.log(`Server running on port ${currentPort}`);
        resolve(server);
      });

      server.on('error', (error) => {
        if (error.code === 'EADDRINUSE' && attempts < MAX_PORT_ATTEMPTS) {
          attempts += 1;
          currentPort += 1;
          console.warn(`Port in use. Retrying on port ${currentPort}...`);
          setTimeout(tryListen, 150);
          return;
        }

        reject(error);
      });
    };

    tryListen();
  });

const start = async () => {
  try {
    await connectDB();

    const port = process.env.PORT || 5000;
    await listenWithFallback(port);
  } catch (error) {
    console.error('Failed to boot server', error);
    process.exit(1);
  }
};

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled Rejection', error);
});

start();
