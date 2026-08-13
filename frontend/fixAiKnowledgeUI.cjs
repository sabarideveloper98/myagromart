const fs = require('fs');

const uiFile = '/Users/sabari/Documents/git/agro-app/frontend/src/pages/owner/AIKnowledgeBasePage.jsx';
let uiContent = fs.readFileSync(uiFile, 'utf8');

// Add editingId state
if (!uiContent.includes('const [editingId, setEditingId]')) {
  uiContent = uiContent.replace(
    `const [activeTab, setActiveTab] = useState('list');`,
    `const [activeTab, setActiveTab] = useState('list');\n  const [editingId, setEditingId] = useState(null);`
  );
}

// Add handleEditClick function
if (!uiContent.includes('const handleEditClick = (issue) => {')) {
  const handleEditCode = `
  const handleEditClick = (issue) => {
    setFormData({
      crop: issue.crop || '',
      issue: issue.issue || '',
      issueCategory: issue.issueCategory || 'Disease',
      symptoms: issue.symptoms ? issue.symptoms.join(', ') : '',
      causes: issue.causes ? issue.causes.join(', ') : '',
      recommendedCategories: issue.recommendedCategories ? issue.recommendedCategories.join(', ') : '',
      recommendedActiveIngredients: issue.recommendedActiveIngredients ? issue.recommendedActiveIngredients.join(', ') : '',
      prevention: issue.prevention ? issue.prevention.join(', ') : '',
      explanation: issue.explanation || ''
    });
    setEditingId(issue._id);
    setActiveTab('add');
  };
`;
  uiContent = uiContent.replace(
    `const handleInputChange = (e) => {`,
    `${handleEditCode}\n  const handleInputChange = (e) => {`
  );
}

// Update handleAddSubmit for PUT request
if (!uiContent.includes('await axios.put(`/api/admin/ai/issues/${editingId}`')) {
  uiContent = uiContent.replace(
    `await axios.post('/api/admin/ai/issues', payload, {
        headers: { Authorization: \`Bearer \${token}\` }
      });
      setMessage({ type: 'success', text: 'Issue added successfully' });`,
    `if (editingId) {
        await axios.put(\`/api/admin/ai/issues/\${editingId}\`, payload, {
          headers: { Authorization: \`Bearer \${token}\` }
        });
        setMessage({ type: 'success', text: 'Issue updated successfully' });
      } else {
        await axios.post('/api/admin/ai/issues', payload, {
          headers: { Authorization: \`Bearer \${token}\` }
        });
        setMessage({ type: 'success', text: 'Issue added successfully' });
      }`
  );
  
  // Clear editingId on submit
  uiContent = uiContent.replace(
    `setFormData({ crop: '', issue: '', issueCategory: 'Disease', symptoms: '', causes: '', recommendedCategories: '', recommendedActiveIngredients: '', prevention: '', explanation: '' });`,
    `setFormData({ crop: '', issue: '', issueCategory: 'Disease', symptoms: '', causes: '', recommendedCategories: '', recommendedActiveIngredients: '', prevention: '', explanation: '' });\n      setEditingId(null);`
  );
}

// Update tab switching to clear editingId
uiContent = uiContent.replace(
  `onClick={() => setActiveTab('list')}`,
  `onClick={() => { setActiveTab('list'); setEditingId(null); }}`
);
uiContent = uiContent.replace(
  `onClick={() => setActiveTab('add')}`,
  `onClick={() => { setActiveTab('add'); setEditingId(null); setFormData({ crop: '', issue: '', issueCategory: 'Disease', symptoms: '', causes: '', recommendedCategories: '', recommendedActiveIngredients: '', prevention: '', explanation: '' }); }}`
);
uiContent = uiContent.replace(
  `onClick={() => setActiveTab('import')}`,
  `onClick={() => { setActiveTab('import'); setEditingId(null); }}`
);

// Update Add Issue button text based on editingId
uiContent = uiContent.replace(
  `<Plus className="w-4 h-4" /> Add Issue`,
  `{editingId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {editingId ? 'Edit Issue' : 'Add Issue'}`
);

// Update form submit button text
uiContent = uiContent.replace(
  `Save Issue to Knowledge Base`,
  `{editingId ? 'Update Issue' : 'Save Issue to Knowledge Base'}`
);

// Add Edit button in the table
if (!uiContent.includes('onClick={() => handleEditClick(issue)}')) {
  uiContent = uiContent.replace(
    `<button onClick={() => handleDelete(issue._id)}`,
    `<button onClick={() => handleEditClick(issue)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(issue._id)}`
  );
}

fs.writeFileSync(uiFile, uiContent);
console.log("Updated AIKnowledgeBasePage.jsx");
