const fs = require('fs');
const routesFile = '/Users/sabari/Documents/git/agro-app/backend/routes/productRoutes.js';
let content = fs.readFileSync(routesFile, 'utf8');

// First remove the bad route if it was appended after
content = content.replace(`router.get('/', getProducts);\nrouter.get('/symptoms', getAllSymptoms);`, `router.get('/', getProducts);`);

// Now insert it before /:id
content = content.replace(
  `router.get('/:id', getProductById);`,
  `router.get('/symptoms', getAllSymptoms);\nrouter.get('/:id', getProductById);`
);

fs.writeFileSync(routesFile, content);
console.log("Updated productRoutes.js");
