const fs = require('fs');

const uiFile = '/Users/sabari/Documents/git/agro-app/frontend/src/pages/customer/AIAssistantPage.jsx';
let uiContent = fs.readFileSync(uiFile, 'utf8');
uiContent = uiContent.replace(
  `      const response = await axios.post('/api/ai/suggest', { 
        crop,
        issue: finalIssueText 
      });`,
  `      const response = await axios.post('/api/ai/suggest', { 
        crop,
        issue: finalIssueText,
        symptoms: selectedSymptoms
      });`
);
fs.writeFileSync(uiFile, uiContent);

const apiFile = '/Users/sabari/Documents/git/agro-app/backend/controllers/aiController.js';
let apiContent = fs.readFileSync(apiFile, 'utf8');

// Replace top require
if (!apiContent.includes('const Category = require')) {
  apiContent = apiContent.replace(
    `const CropIssue = require('../models/CropIssue');`,
    `const CropIssue = require('../models/CropIssue');\nconst Category = require('../models/Category');`
  );
}

// Replace req.body extraction
apiContent = apiContent.replace(
  `const { issue, crop } = req.body; // Added crop parameter`,
  `const { issue, crop, symptoms = [] } = req.body;`
);

// Replace fallback logic entirely
const fallbackStartStr = `    // --- FALLBACK TO MONGODB LOCAL ENGINE ---`;
const fallbackStartIdx = apiContent.indexOf(fallbackStartStr);

const fallbackEndIdx = apiContent.lastIndexOf(`  } catch (error) {`);

const newFallback = `    // --- FALLBACK TO MONGODB LOCAL ENGINE ---
    console.log("Using Local Knowledge Base Fallback...");

    let matchedIssue = null;
    const searchTerms = [issue, ...symptoms].filter(Boolean).join(' ');
    
    const searchQuery = { $text: { $search: searchTerms } };
    if (crop) searchQuery.crop = new RegExp(crop, 'i');

    const issues = await CropIssue.find(searchQuery)
      .sort({ score: { $meta: "textScore" } })
      .limit(1);

    if (issues.length > 0) {
      matchedIssue = issues[0];
    } else {
      const regexQuery = new RegExp(searchTerms.split(/\\s+/).join('|'), 'i');
      const fallbackIssues = await CropIssue.find({
        $or: [
          { symptoms: { $regex: regexQuery } },
          { issue: { $regex: regexQuery } }
        ],
        ...(crop && { crop: new RegExp(crop, 'i') })
      }).limit(1);
      
      if (fallbackIssues.length > 0) matchedIssue = fallbackIssues[0];
    }

    let recommendedProducts = [];
    let orConditions = [];

    if (matchedIssue) {
      if (matchedIssue.recommendedActiveIngredients && matchedIssue.recommendedActiveIngredients.length > 0) {
        orConditions.push({ activeIngredient: { $in: matchedIssue.recommendedActiveIngredients.map(i => new RegExp(i, 'i')) } });
      }

      let symptomRegexes = [new RegExp(matchedIssue.issue, 'i')];
      if (matchedIssue.symptoms) {
         symptomRegexes.push(...matchedIssue.symptoms.map(s => new RegExp(s, 'i')));
      }
      orConditions.push({ problemsSolved: { $in: symptomRegexes } });

      if (matchedIssue.recommendedCategories && matchedIssue.recommendedCategories.length > 0) {
        const catRegex = new RegExp(matchedIssue.recommendedCategories.join('|'), 'i');
        const matchedCats = await Category.find({ name: { $regex: catRegex } });
        if (matchedCats.length > 0) {
          orConditions.push({ category: { $in: matchedCats.map(c => c._id) } });
        }
        orConditions.push({ fertilizerType: { $regex: catRegex } });
      }

      orConditions.push({ description: { $regex: new RegExp(matchedIssue.issue, 'i') } });
      orConditions.push({ name: { $regex: new RegExp(matchedIssue.issue, 'i') } });

      recommendedProducts = await Product.find({ $or: orConditions }).populate('category brand').limit(10);

      return res.json({
        success: true,
        source: 'local',
        issue: matchedIssue.issue,
        confidence: "High (Local Match)",
        explanation: matchedIssue.explanation,
        recommendation: matchedIssue.prevention,
        products: recommendedProducts
      });

    } else {
      const regexQuery = new RegExp(searchTerms.split(/\\s+/).join('|'), 'i');
      
      orConditions.push({ problemsSolved: { $regex: regexQuery } });
      orConditions.push({ description: { $regex: regexQuery } });
      orConditions.push({ name: { $regex: regexQuery } });

      recommendedProducts = await Product.find({ $or: orConditions }).populate('category brand').limit(10);

      return res.json({
        success: true,
        source: 'local',
        issue: 'Unknown Issue',
        confidence: 'Low',
        explanation: 'We could not definitively identify a specific disease based on the local knowledge base, but we found products that may treat the symptoms you described.',
        recommendation: ['Please consult a local agricultural expert for accurate diagnosis.'],
        products: recommendedProducts
      });
    }
`;

if (fallbackStartIdx !== -1 && fallbackEndIdx !== -1) {
  const finalContent = apiContent.substring(0, fallbackStartIdx) + newFallback + apiContent.substring(fallbackEndIdx);
  fs.writeFileSync(apiFile, finalContent);
  console.log("Successfully updated aiController.js");
} else {
  console.log("Failed to find boundaries in aiController.js");
}
