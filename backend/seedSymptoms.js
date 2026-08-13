const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Symptom = require('./models/Symptom');

dotenv.config();

const initialSymptoms = [
  'Yellow leaves', 'Leaves curling upward', 'Whiteflies visible', 'Brown spots', 'Stunted growth', 'Holes in leaves', 'Wilting', 'Poor fruit production'
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");
    for (let sym of initialSymptoms) {
      await Symptom.updateOne(
        { name: sym },
        { $setOnInsert: { name: sym, isActive: true } },
        { upsert: true }
      );
    }
    console.log("Symptoms seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seed();
