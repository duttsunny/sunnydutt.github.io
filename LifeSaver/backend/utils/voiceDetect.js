// utils/voiceDetect.js
// Placeholder for server-side voice utilities if needed. Client does TensorFlow.js.

function normalizeKeyword(text) {
  if (!text) return '';
  return String(text).toLowerCase().trim();
}

function isHelpKeyword(text) {
  return normalizeKeyword(text) === 'help';
}

module.exports = { isHelpKeyword };
