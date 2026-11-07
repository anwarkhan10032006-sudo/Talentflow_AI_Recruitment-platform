const geminiResumeService = require('./geminiResumeService');
const semanticClassifier = require('./semanticClassifier');

module.exports = {
  ...geminiResumeService,
  ...semanticClassifier,
  geminiResumeService,
  semanticClassifier,
};
