const fs = require('fs');

const uiFile = '/Users/sabari/Documents/git/agro-app/frontend/src/pages/customer/AIAssistantPage.jsx';
let uiContent = fs.readFileSync(uiFile, 'utf8');

// Add categories state and useEffect
if (!uiContent.includes('const [categories, setCategories]')) {
  uiContent = uiContent.replace(
    `const AIAssistantPage = () => {`,
    `const AIAssistantPage = () => {
  const [categories, setCategories] = useState([]);`
  );
  
  uiContent = uiContent.replace(
    `const [crop, setCrop] = useState('');`,
    `const [category, setCategory] = useState('');`
  );
  
  const useEffectCode = `
  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get('/api/categories');
        if (data.success) {
          setCategories(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);
`;
  uiContent = uiContent.replace(
    `const [error, setError] = useState(null);`,
    `const [error, setError] = useState(null);\n${useEffectCode}`
  );
}

// Update axios.post payload
uiContent = uiContent.replace(
  `        crop,`,
  `        category,`
);

// Update HTML dropdown
uiContent = uiContent.replace(
  `<Sprout className="w-5 h-5 text-emerald-600" /> Which Crop?`,
  `<Sprout className="w-5 h-5 text-emerald-600" /> Which Category?`
);
uiContent = uiContent.replace(
  `value={crop}\n                onChange={(e) => setCrop(e.target.value)}`,
  `value={category}\n                onChange={(e) => setCategory(e.target.value)}`
);
uiContent = uiContent.replace(
  `<option value="" disabled>Select a crop...</option>`,
  `<option value="" disabled>Select a category...</option>`
);
uiContent = uiContent.replace(
  `{cropsList.map(c => (\n                  <option key={c} value={c}>{c}</option>\n                ))}`,
  `{categories.map(c => (\n                  <option key={c._id} value={c.name}>{c.name}</option>\n                ))}`
);
uiContent = uiContent.replace(
  `|| !crop}`,
  `|| !category}`
);

fs.writeFileSync(uiFile, uiContent);
console.log("Updated AIAssistantPage.jsx");

const apiFile = '/Users/sabari/Documents/git/agro-app/backend/controllers/aiController.js';
let apiContent = fs.readFileSync(apiFile, 'utf8');

// Update req.body
apiContent = apiContent.replace(
  `const { issue, crop, symptoms = [] } = req.body;`,
  `const { issue, category, symptoms = [] } = req.body;`
);

// Update search logic: remove crop requirement from CropIssue, but use category for Product
// We'll replace all instances of crop with nothing in the CropIssue search, and add category to product search.
apiContent = apiContent.replace(
  `if (crop) searchQuery.crop = new RegExp(crop, 'i');`,
  `// Removed crop filter for CropIssue since we use category now`
);

apiContent = apiContent.replace(
  `...(crop && { crop: new RegExp(crop, 'i') })`,
  `// crop logic removed`
);

// Update Product query to filter by category if category is provided
const categoryFilterLogic = `
      if (category) {
        const catMatch = await Category.findOne({ name: new RegExp('^' + category + '$', 'i') });
        if (catMatch) {
          orConditions.push({ category: catMatch._id });
        }
      }
`;

// Insert category filter logic into the product query building
apiContent = apiContent.replace(
  `      const productQuery = { $or: orConditions };
      if (crop) {`,
  `${categoryFilterLogic}\n      const productQuery = { $or: orConditions };\n      if (false) {`
);

apiContent = apiContent.replace(
  `      const productQuery = { $or: orConditions };\n\n      recommendedProducts = await Product.find({ $or: orConditions })`,
  `${categoryFilterLogic}\n      recommendedProducts = await Product.find({ $or: orConditions })`
);

fs.writeFileSync(apiFile, apiContent);
console.log("Updated aiController.js");

