require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 5000;

async function start() {
  console.log('Starting in-memory MongoDB...');

  const mongod = await MongoMemoryServer.create({
    instance: { port: 27017 },
    timeout: 60000,
  });
  const uri = mongod.getUri();
  console.log(`In-memory MongoDB started at: ${uri}`);

  await mongoose.connect(uri);
  console.log('Connected to in-memory MongoDB');

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API health check: http://localhost:${PORT}/api/v1/health`);
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log('\nShutting down...');
    server.close();
    await mongoose.disconnect();
    await mongod.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
