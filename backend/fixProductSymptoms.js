const fs = require('fs');

const controllerFile = '/Users/sabari/Documents/git/agro-app/backend/controllers/productController.js';
let controllerContent = fs.readFileSync(controllerFile, 'utf8');

if (!controllerContent.includes('getAllSymptoms')) {
  const getAllSymptomsStr = `
// @desc Get all unique symptoms from problemsSolved
// @route GET /api/products/symptoms
const getAllSymptoms = async (req, res, next) => {
  try {
    const products = await Product.find({}, 'problemsSolved');
    let symptomsSet = new Set();
    
    products.forEach(p => {
      if (p.problemsSolved && p.problemsSolved.length > 0) {
        p.problemsSolved.forEach(s => {
          try {
            const parsed = JSON.parse(s);
            if (Array.isArray(parsed)) {
              parsed.forEach(item => symptomsSet.add(item));
            } else {
              symptomsSet.add(parsed);
            }
          } catch(e) {
            symptomsSet.add(s);
          }
        });
      }
    });

    const symptoms = Array.from(symptomsSet).filter(Boolean).map(s => s.trim());
    res.json({ success: true, symptoms });
  } catch (error) {
    next(error);
  }
};
`;

  controllerContent = controllerContent.replace(
    `module.exports = {`,
    `${getAllSymptomsStr}\nmodule.exports = {\n  getAllSymptoms,`
  );
  fs.writeFileSync(controllerFile, controllerContent);
  console.log("Updated productController.js");
}

const routesFile = '/Users/sabari/Documents/git/agro-app/backend/routes/productRoutes.js';
let routesContent = fs.readFileSync(routesFile, 'utf8');

if (!routesContent.includes('getAllSymptoms')) {
  routesContent = routesContent.replace(
    `getLowStockProducts\n} = require('../controllers/productController');`,
    `getLowStockProducts,\n  getAllSymptoms\n} = require('../controllers/productController');`
  );
  
  routesContent = routesContent.replace(
    `router.get('/', getProducts);`,
    `router.get('/', getProducts);\nrouter.get('/symptoms', getAllSymptoms);`
  );
  fs.writeFileSync(routesFile, routesContent);
  console.log("Updated productRoutes.js");
}

