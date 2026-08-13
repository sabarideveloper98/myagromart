const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { getDashboardSummary } = require('./controllers/reportController');

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected.");
  const req = {};
  const res = {
    json: (data) => console.log(JSON.stringify(data, null, 2))
  };
  const next = (err) => console.error("Error:", err);
  
  await getDashboardSummary(req, res, next);
  process.exit(0);
};

run();
