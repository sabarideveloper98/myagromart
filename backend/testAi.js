const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { getMedicineSuggestion } = require('./controllers/aiController');

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  
  const req = {
    body: {
      crop: 'Tomato',
      issue: 'Tomato Leaf Curl Virus Symptoms: Yellow leaves',
      symptoms: ['Yellow leaves']
    }
  };
  const res = {
    json: (data) => console.log(JSON.stringify(data, null, 2)),
    status: (code) => {
        console.log("Status:", code);
        return res;
    }
  };
  
  await getMedicineSuggestion(req, res);
  process.exit(0);
};

run();
