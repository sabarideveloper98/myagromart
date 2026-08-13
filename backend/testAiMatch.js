const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { getMedicineSuggestion } = require('./controllers/aiController');

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  
  const req = {
    body: {
      category: 'Tomoto',
      issue: 'yellow leaves',
      symptoms: ['["yellow leaves"]'] // Depending on how frontend sends it
    }
  };
  const res = {
    json: (data) => console.log(JSON.stringify(data, null, 2)),
    status: (code) => {
        console.log("Status:", code);
        return { json: (d) => console.log(d) };
    }
  };
  
  await getMedicineSuggestion(req, res);
  process.exit(0);
};

run();
