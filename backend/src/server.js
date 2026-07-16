require('dotenv').config();

const app = require('./app');
const { connectDatabase } = require('./config/db');
const { seedDatabase } = require('./seed');

const port = Number(process.env.PORT || 4000);

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing. Create backend/.env from backend/.env.example');
  }

  await connectDatabase();
  await seedDatabase();

  app.listen(port, () => {
    console.log(`Backend running on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});