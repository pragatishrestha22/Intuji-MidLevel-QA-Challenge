const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    // Disable automatic retries to prevent repetition
    retries: {
      runMode: 0,
      openMode: 0
    },
    // Increase timeouts to prevent premature failures
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    pageLoadTimeout: 60000
  },
});
