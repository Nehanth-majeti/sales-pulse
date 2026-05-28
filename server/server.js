const app = require('./app');
const connectDB = require('./config/db');
const { seedData } = require('./utils/seed');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

connectDB()
  .then(async () => {
    if (process.env.NODE_ENV !== 'production') {
      await seedData(true);
    }

    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
