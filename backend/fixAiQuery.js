const fs = require('fs');
const apiFile = '/Users/sabari/Documents/git/agro-app/backend/controllers/aiController.js';
let content = fs.readFileSync(apiFile, 'utf8');

const fallbackStartStr = `    // --- FALLBACK TO MONGODB LOCAL ENGINE ---`;
const fallbackStartIdx = content.indexOf(fallbackStartStr);
const fallbackEndIdx = content.lastIndexOf(`  } catch (error) {`);

const newFallback = `    // --- FALLBACK TO MONGODB LOCAL ENGINE ---
    console.log("Using Local Knowledge Base Fallback...");

    // Get the exact Category ID for the selected category
    let matchedCategoryId = null;
    if (category) {
      const catMatch = await Category.findOne({ name: new RegExp('^' + category + '$', 'i') });
      if (catMatch) {
        matchedCategoryId = catMatch._id;
      }
    }

    const searchTerms = [issue, ...symptoms].filter(Boolean).join(' ');
    
    // 1. Try to find a matched CropIssue for recommendations and explanation
    let matchedIssue = null;
    const searchQuery = { $text: { $search: searchTerms } };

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
        ]
      }).limit(1);
      
      if (fallbackIssues.length > 0) matchedIssue = fallbackIssues[0];
    }

    // 2. Strict Match for Products: Category AND problemsSolved
    let productQuery = {};
    let andConditions = [];

    // MUST match category
    if (matchedCategoryId) {
      andConditions.push({ category: matchedCategoryId });
    }

    // MUST match symptoms (problemsSolved)
    if (symptoms && symptoms.length > 0) {
      const symptomRegexes = symptoms.map(s => new RegExp(s, 'i'));
      andConditions.push({ problemsSolved: { $in: symptomRegexes } });
    } else if (searchTerms) {
      const issueRegex = new RegExp(searchTerms.split(/\\s+/).join('|'), 'i');
      andConditions.push({ problemsSolved: { $regex: issueRegex } });
    }

    if (andConditions.length > 0) {
      productQuery = { $and: andConditions };
    }

    const recommendedProducts = await Product.find(productQuery).populate('category brand').limit(10);

    if (matchedIssue) {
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
      return res.json({
        success: true,
        source: 'local',
        issue: 'Unknown Issue',
        confidence: 'Low',
        explanation: 'We could not definitively identify a specific disease based on the local knowledge base, but we found products that treat the symptoms in this category.',
        recommendation: ['Please consult a local agricultural expert for accurate diagnosis.'],
        products: recommendedProducts
      });
    }
`;

if (fallbackStartIdx !== -1 && fallbackEndIdx !== -1) {
  const finalContent = content.substring(0, fallbackStartIdx) + newFallback + content.substring(fallbackEndIdx);
  fs.writeFileSync(apiFile, finalContent);
  console.log("Successfully updated aiController.js");
} else {
  console.log("Failed to find boundaries in aiController.js");
}
