import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`QuickTask API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start QuickTask server:', err.message);
    process.exit(1);
  }
}

startServer();

