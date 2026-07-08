/**
 * React + TypeScript ESLint configuration shared across React packages.
 */
const base = require("./base");

module.exports = {
  ...base,
  plugins: [...base.plugins, "react", "react-hooks"],
  extends: [...base.extends, "plugin:react/recommended", "plugin:react-hooks/recommended"],
  settings: {
    react: { version: "detect" },
  },
  env: {
    ...base.env,
    browser: true,
  },
  rules: {
    ...base.rules,
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off",
  },
};
