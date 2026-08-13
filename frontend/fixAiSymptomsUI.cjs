const fs = require('fs');

const uiFile = '/Users/sabari/Documents/git/agro-app/frontend/src/pages/customer/AIAssistantPage.jsx';
let uiContent = fs.readFileSync(uiFile, 'utf8');

// 1. Remove the hardcoded commonSymptoms
const hardcodedSymptoms = `const commonSymptoms = [
  'Yellow leaves', 'Leaves curling upward', 'Whiteflies visible', 'Brown spots', 'Stunted growth', 'Holes in leaves', 'Wilting', 'Poor fruit production'
];`;

uiContent = uiContent.replace(hardcodedSymptoms, '');

// 2. Add state for commonSymptoms
if (!uiContent.includes('const [commonSymptoms, setCommonSymptoms]')) {
  uiContent = uiContent.replace(
    `const [categories, setCategories] = useState([]);`,
    `const [categories, setCategories] = useState([]);\n  const [commonSymptoms, setCommonSymptoms] = useState([]);`
  );
}

// 3. Add fetch logic in useEffect
if (!uiContent.includes('/api/products/symptoms')) {
  const fetchSymptomsCode = `
      try {
        const { data } = await axios.get('/api/products/symptoms');
        if (data.success) {
          setCommonSymptoms(data.symptoms);
        }
      } catch (err) {
        console.error('Failed to fetch symptoms:', err);
      }
`;
  uiContent = uiContent.replace(
    `fetchCategories();`,
    `fetchCategories();${fetchSymptomsCode}`
  );
}

fs.writeFileSync(uiFile, uiContent);
console.log("Updated AIAssistantPage.jsx");
