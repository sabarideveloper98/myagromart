const { GoogleGenerativeAI } = require('@google/generative-ai');
const Product = require('../models/Product');
const CropIssue = require('../models/CropIssue');
const Category = require('../models/Category');
const Brand = require('../models/Brand');

// @desc    Get AI medicine suggestions based on crop issue with local DB fallback
// @route   POST /api/ai/suggest
// @access  Public
exports.getMedicineSuggestion = async (req, res) => {
  try {
    const { issue, category, symptoms = [] } = req.body;

    if (!issue) {
      return res.status(400).json({ success: false, message: 'Please provide an issue description.' });
    }

    // Try Gemini First
    let geminiSuccess = false;
    let geminiResult = null;

    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        // Fetch products to send as context (limit to save tokens)
        const products = await Product.find({}).select('_id name description activeIngredient problemsSolved cropApplicable category').populate('category', 'name');
        const catalogData = products.map(p => ({
          id: p._id,
          name: p.name,
          activeIngredient: p.activeIngredient,
          problemsSolved: p.problemsSolved,
          crops: p.cropApplicable
        }));

        const prompt = `
You are an expert agricultural consultant. A farmer is facing the following issue with their crops/plants:
Crop: ${crop || 'Unknown'}
Issue: "${issue}"

Here is the catalog of available products:
${JSON.stringify(catalogData)}

Analyze the problem. IMPORTANT: Your response MUST be valid JSON with this exact structure:
{
  "issue": "Name of the disease/pest",
  "confidence": "90%",
  "explanation": "Detailed explanation of the issue.",
  "recommendation": ["Prevention step 1", "Prevention step 2"],
  "recommendedProductIds": ["id1", "id2"]
}
Only recommend IDs from the catalog. Return raw JSON text without markdown blocks.
        `;

        const result = await model.generateContent(prompt);
        let text = (await result.response).text().trim();

        if (text.startsWith('\`\`\`json')) text = text.replace(/^\`\`\`json/, '').replace(/\`\`\`$/, '').trim();
        else if (text.startsWith('\`\`\`')) text = text.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '').trim();

        const parsedResult = JSON.parse(text);

        const recommendedProducts = await Product.find({
          _id: { $in: parsedResult.recommendedProductIds || [] },
        }).populate('category brand');

        return res.json({
          success: true,
          source: 'gemini',
          issue: parsedResult.issue,
          confidence: parsedResult.confidence,
          explanation: parsedResult.explanation,
          recommendation: parsedResult.recommendation,
          products: recommendedProducts
        });

      } catch (geminiError) {
        console.info("Info: Gemini API quota exceeded or unavailable. Falling back to Local AI Knowledge Base.");
        // Fallthrough to local DB
      }
    }

    // --- FALLBACK TO MONGODB LOCAL ENGINE ---
    console.log("Using Local Knowledge Base Fallback...");

    let matchedCategoryId = null;
    if (category) {
      const catMatch = await Category.findOne({ name: new RegExp('^' + category + '$', 'i') });
      if (catMatch) {
        matchedCategoryId = catMatch._id;
      }
    }

    const searchTerms = [issue, ...symptoms].filter(Boolean).join(' ');

    // Strict Match for Products: Category AND problemsSolved
    let productQuery = {};
    let andConditions = [];

    // MUST match category
    if (matchedCategoryId) {
      andConditions.push({ category: matchedCategoryId });
    }

    // MUST match symptoms (problemsSolved)
    if (symptoms && symptoms.length > 0) {
      const symptomRegexes = symptoms.map(s => new RegExp(s, 'i'));
      andConditions.push({ problemsSolved: { $all: symptomRegexes } });
    } else if (searchTerms) {
      const issueRegex = new RegExp(searchTerms.split(/\s+/).join('|'), 'i');
      andConditions.push({ problemsSolved: { $regex: issueRegex } });
    }

    if (andConditions.length > 0) {
      productQuery = { $and: andConditions };
    }

    const recommendedProducts = await Product.find(productQuery).populate('category brand').limit(10);

    return res.json({
      success: true,
      source: 'local',
      issue: symptoms && symptoms.length > 0 ? `Matches for: ${symptoms.join(', ')}` : `Products for ${category}`,
      confidence: "High (Direct Match)",
      explanation: 'We have filtered the exact products from our catalog that match your selected category and symptoms.',
      recommendation: [],
      products: recommendedProducts
    });

  } catch (error) {
    console.error('AI Suggestion Error:', error);
    res.status(500).json({ success: false, message: 'Server Error processing AI request' });
  }
};
