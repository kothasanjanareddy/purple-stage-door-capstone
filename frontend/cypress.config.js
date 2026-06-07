import { defineConfig } from "cypress";
import dotenv from "dotenv";

dotenv.config(); // load variables from .env

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // Pass FRONTEND_URL to Cypress environment
      // eslint-disable-next-line no-undef
      config.env.FRONTEND_URL = process.env.FRONTEND_URL;
      return config;
    },
  },
});
