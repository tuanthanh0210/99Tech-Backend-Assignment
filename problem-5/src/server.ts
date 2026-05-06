import 'module-alias/register';
import 'reflect-metadata';
import app from './app';
import { env } from './config/env';
import { AppDataSource } from './data-source';

const PORT = env.PORT || 3000;

const startServer = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    console.log('Database connection initialized successfully');

    app.listen(PORT, () => {
      console.log(`Server is running: http://localhost:${PORT}/api/v1`);
    });
  } catch (error) {
    console.error('Error during Data Source initialization:', error);
    process.exit(1);
  }
};

process.on('unhandledRejection', (reason: unknown) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();
