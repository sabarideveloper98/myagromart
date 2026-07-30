const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const Combo = require('../models/Combo');
const StockHistory = require('../models/StockHistory');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Category.deleteMany();
    await Brand.deleteMany();
    await Product.deleteMany();
    await Combo.deleteMany();
    await StockHistory.deleteMany();

    console.log('Cleared old database records.');

    // 1. Create Default Users
    const shopOwner = await User.create({
      name: 'Ramesh Agro Owner',
      email: 'owner@agromart.com',
      password: 'owner123',
      phone: '9876543210',
      role: 'shop_owner',
      isVerified: true
    });

    const testCustomer = await User.create({
      name: 'Farmer Suresh Kumar',
      email: 'customer@agromart.com',
      password: 'customer123',
      phone: '9876543211',
      role: 'customer',
      isVerified: true
    });

    console.log('Users created:');
    console.log(' - Shop Owner: owner@agromart.com / owner123');
    console.log(' - Customer: customer@agromart.com / customer123');

    // 2. Create Categories
    const categories = await Category.insertMany([
      {
        name: 'Fertilizers',
        description: 'Chemical, Organic, and NPK fertilizers for maximum crop yield.',
        image: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=500&auto=format&fit=crop'
      },
      {
        name: 'Hybrid Seeds',
        description: 'High-yielding hybrid seeds for vegetables, cotton, grains, and pulses.',
        image: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=500&auto=format&fit=crop'
      },
      {
        name: 'Pesticides & Protection',
        description: 'Insecticides, fungicides, and herbicides for safe crop protection.',
        image: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=500&auto=format&fit=crop'
      },
      {
        name: 'Growth Promoters',
        description: 'Bio-stimulants, plant hormones, and yield enhancers.',
        image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=500&auto=format&fit=crop'
      },
      {
        name: 'Micronutrients',
        description: 'Essential Zinc, Boron, Iron, and Magnesium supplements for soil.',
        image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=500&auto=format&fit=crop'
      }
    ]);

    console.log(`Created ${categories.length} categories.`);

    // 3. Create Brands
    const brands = await Brand.insertMany([
      { name: 'IFFCO', description: 'Indian Farmers Fertiliser Cooperative Limited' },
      { name: 'Bayer CropScience', description: 'Global leader in crop protection & high-yield seeds' },
      { name: 'Syngenta', description: 'Innovative agricultural seeds and pesticide solutions' },
      { name: 'Coromandel International', description: 'Premier provider of phosphatic fertilizers & nutrients' },
      { name: 'Tata Rallis', description: 'Trusted Indian agri-inputs manufacturer' }
    ]);

    console.log(`Created ${brands.length} brands.`);

    // Map Category IDs
    const fertCat = categories.find(c => c.name === 'Fertilizers')._id;
    const seedCat = categories.find(c => c.name === 'Hybrid Seeds')._id;
    const pestCat = categories.find(c => c.name === 'Pesticides & Protection')._id;
    const growthCat = categories.find(c => c.name === 'Growth Promoters')._id;
    const microCat = categories.find(c => c.name === 'Micronutrients')._id;

    // Map Brand IDs
    const iffcoBrand = brands.find(b => b.name === 'IFFCO')._id;
    const bayerBrand = brands.find(b => b.name === 'Bayer CropScience')._id;
    const syngentaBrand = brands.find(b => b.name === 'Syngenta')._id;
    const coromandelBrand = brands.find(b => b.name === 'Coromandel International')._id;
    const tataBrand = brands.find(b => b.name === 'Tata Rallis')._id;

    // 4. Create Products
    const products = await Product.insertMany([
      {
        name: 'IFFCO NPK 19:19:19 Water Soluble Fertilizer',
        description: 'Balanced NPK fertilizer providing equal proportions of Nitrogen, Phosphorus, and Potassium. Boosts vegetative growth and flowering.',
        sku: 'AGRO-NPK-1919',
        category: fertCat,
        brand: iffcoBrand,
        fertilizerType: 'Chemical',
        price: 320,
        discountPrice: 280,
        stock: 50,
        unit: '1 Kg',
        images: ['https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=600&auto=format&fit=crop'],
        isFeatured: true,
        averageRating: 4.8,
        numReviews: 24,
        composition: 'Nitrogen 19%, Phosphorus 19%, Potassium 19%',
        usageInstructions: 'Dissolve 5g in 1 liter of water and spray evenly on leaves or soil root zone.',
        suitableCrops: ['Paddy', 'Wheat', 'Tomato', 'Cotton', 'Sugarcane']
      },
      {
        name: 'Gromor 20:20:0:13 Ammonium Phosphate Sulphate',
        description: 'High quality granulated complex fertilizer rich in Nitrogen, Phosphorus, and Sulphur for oilseeds and cereals.',
        sku: 'AGRO-GROMOR-2020',
        category: fertCat,
        brand: coromandelBrand,
        fertilizerType: 'Chemical',
        price: 1450,
        discountPrice: 1350,
        stock: 30,
        unit: '50 Kg Bag',
        images: ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&auto=format&fit=crop'],
        isFeatured: true,
        averageRating: 4.6,
        numReviews: 18,
        composition: 'Nitrogen 20%, Phosphate 20%, Sulphur 13%',
        usageInstructions: 'Apply at basal dosing or first top dressing during crop sowing.',
        suitableCrops: ['Groundnut', 'Soybean', 'Maize', 'Paddy']
      },
      {
        name: 'Bio-Organic Liquid Humic Acid + Fulvic Acid Extract',
        description: '100% Organic Soil Conditioner that increases soil cation exchange capacity, root elongation, and nutrient absorption.',
        sku: 'AGRO-HUMIC-1L',
        category: growthCat,
        brand: tataBrand,
        fertilizerType: 'Organic',
        price: 650,
        discountPrice: 550,
        stock: 8, // Low stock demo!
        unit: '1 Liter',
        images: ['https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600&auto=format&fit=crop'],
        isFeatured: true,
        averageRating: 4.9,
        numReviews: 32,
        composition: 'Humic Acid 12%, Fulvic Acid 3%, Seaweed Extract 5%',
        usageInstructions: 'Mix 2-3 ml per liter of water during drip irrigation or foliar spray.',
        suitableCrops: ['All Fruits', 'Vegetables', 'Flowers', 'Spices']
      },
      {
        name: 'Bayer Nativo Fungicide (Tebuconazole + Trifloxystrobin)',
        description: 'Broad spectrum systemic fungicide for control of sheath blight, leaf spot, and powdery mildew in paddy and vegetables.',
        sku: 'AGRO-BAYER-NAT',
        category: pestCat,
        brand: bayerBrand,
        fertilizerType: 'Pesticide',
        price: 980,
        discountPrice: 890,
        stock: 25,
        unit: '100 Grams',
        images: ['https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=600&auto=format&fit=crop'],
        isFeatured: false,
        averageRating: 4.7,
        numReviews: 15,
        composition: 'Tebuconazole 50% + Trifloxystrobin 25% WG',
        usageInstructions: 'Spray 0.4 grams per liter of water at early disease manifestation.',
        suitableCrops: ['Paddy', 'Chilli', 'Tomato', 'Mango']
      },
      {
        name: 'Syngenta Hybrid Tomato Seeds (NK-6240)',
        description: 'High yield disease-resistant hybrid tomato seeds with thick skin suitable for long distance transportation.',
        sku: 'AGRO-SYN-TOMATO',
        category: seedCat,
        brand: syngentaBrand,
        fertilizerType: 'Seeds',
        price: 450,
        discountPrice: 399,
        stock: 40,
        unit: '10 Grams (Approx 3000 seeds)',
        images: ['https://images.unsplash.com/photo-1592417817098-8f3d6ef23a07?w=600&auto=format&fit=crop'],
        isFeatured: true,
        averageRating: 4.9,
        numReviews: 40,
        composition: '98% Germination Purity Certified Seeds',
        usageInstructions: 'Nursery bed sowing followed by 25-day seedling transplantation.',
        suitableCrops: ['Tomato']
      },
      {
        name: 'Chelated Zinc EDTA 12% Micronutrient',
        description: 'Prevents zinc deficiency, khaira disease in rice, and leaf bronzing. Essential for chlorophyll synthesis.',
        sku: 'AGRO-ZINC-EDTA',
        category: microCat,
        brand: iffcoBrand,
        fertilizerType: 'Micronutrient',
        price: 380,
        discountPrice: 320,
        stock: 5, // Low stock demo!
        unit: '500 Grams',
        images: ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&auto=format&fit=crop'],
        isFeatured: false,
        averageRating: 4.5,
        numReviews: 12,
        composition: 'Chelated Zinc EDTA 12% min',
        usageInstructions: 'Spray 1g per liter water during crop growth stage.',
        suitableCrops: ['Paddy', 'Citrus', 'Maize', 'Cotton']
      }
    ]);

    console.log(`Created ${products.length} products.`);

    // 5. Create Fertilizer & Product Combo Packs
    const combos = await Combo.insertMany([
      {
        name: '🌾 Paddy Complete Yield & Protection Combo',
        description: 'All-in-one crop protection bundle for Paddy farmers. Combines NPK 19:19:19 growth booster with Bayer Nativo fungicide and Chelated Zinc for maximum grain filling.',
        products: [
          { product: products[0]._id, quantity: 2 }, // 2x IFFCO NPK 19:19:19
          { product: products[3]._id, quantity: 1 }, // 1x Bayer Nativo
          { product: products[5]._id, quantity: 1 }  // 1x Chelated Zinc
        ],
        originalPrice: 2000,
        comboPrice: 1599,
        savingsPercentage: 20,
        stock: 15,
        images: ['https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=600&auto=format&fit=crop'],
        isFeatured: true,
        targetCrop: 'Paddy / Rice'
      },
      {
        name: '🌱 Organic Soil Health & Root Boost Super Combo',
        description: 'Restore soil fertility organically! Contains Bio-Organic Humic Acid paired with NPK water soluble booster to invigorate root system and microbial activity.',
        products: [
          { product: products[2]._id, quantity: 2 }, // 2x Humic Acid
          { product: products[0]._id, quantity: 1 }  // 1x NPK 19:19:19
        ],
        originalPrice: 1620,
        comboPrice: 1249,
        savingsPercentage: 23,
        stock: 12,
        images: ['https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600&auto=format&fit=crop'],
        isFeatured: true,
        targetCrop: 'All Vegetables & Horticulture'
      }
    ]);

    console.log(`Created ${combos.length} combo packs.`);

    // 6. Record Initial Stock History
    for (const p of products) {
      await StockHistory.create({
        product: p._id,
        previousStock: 0,
        newStock: p.stock,
        changeQuantity: p.stock,
        type: 'Initial Stock',
        updatedBy: shopOwner._id,
        notes: 'Prepopulated store inventory seed'
      });
    }

    console.log('Stock history initialized.');
    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
