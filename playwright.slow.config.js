const baseConfig = require('./playwright.config');

module.exports = {
  ...baseConfig,
  use: {
    ...baseConfig.use,
    slowMo: 5000,
  },
};
