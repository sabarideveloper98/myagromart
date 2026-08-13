const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const CropIssue = require('./models/CropIssue');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await connectDB();
    
    // Clear existing data (optional, but good for a fresh seed)
    await CropIssue.deleteMany();
    
    const data = JSON.parse(fs.readFileSync('./data/cropIssuesSeed.json', 'utf-8'));
    
    await CropIssue.insertMany(data);
    
    console.log(`Data Imported! ${data.length} records added.`);
    process.exit();
  } catch (error) {
    console.error(`Error with import: ${error}`);
    process.exit(1);
  }
};

importData();
