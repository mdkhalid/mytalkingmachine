/**
 * Shared ESLint configurations for the workspace.
 *
 * Usage (in a package's .eslintrc.js):
 *   module.exports = { root: true, extends: ["@voice-ai-friend/eslint-config/base"] };
 *   module.exports = { root: true, extends: ["@voice-ai-friend/eslint-config/react"] };
 */
const base = require("./base");
const react = require("./react");

module.exports = { base, react };
