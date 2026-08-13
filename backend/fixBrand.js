const fs = require('fs');
const apiFile = '/Users/sabari/Documents/git/agro-app/backend/controllers/aiController.js';
let apiContent = fs.readFileSync(apiFile, 'utf8');

if (!apiContent.includes('const Brand = require')) {
  apiContent = apiContent.replace(
    `const Category = require('../models/Category');`,
    `const Category = require('../models/Category');\nconst Brand = require('../models/Brand');`
  );
  fs.writeFileSync(apiFile, apiContent);
  console.log("Added Brand require");
}
