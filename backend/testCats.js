const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const Product = require('./models/Product');

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const cats = await Category.find();
  console.log("Categories:", cats.map(c => c.name));
  
  const prods = await Product.find().select('name fertilizerType category activeIngredient');
  console.log("Products:", prods);
  process.exit(0);
};
run();
