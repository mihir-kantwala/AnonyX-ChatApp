import 'dotenv/config';
import connectDB from './config/db.js';
import app from './app.js';

import { createServer } from 'http';
import { initializeSocket } from './sokect/socketHandler.js';

const PORT = process.env.PORT || 5000;

const server = createServer(app);

const io = initializeSocket(server);

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server is running on port: ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
};

startServer();

export { io };
