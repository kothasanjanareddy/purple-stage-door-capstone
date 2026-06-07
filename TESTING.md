This file includes the information for Testing of the WebApp.
Initially started with manual testing that's all documented under "PurpleStageDoorProductions" project > tests folder

Shifting to Automated Testing
## Running Lighthouse Tests
We use [Lighthouse](https://github.com/GoogleChrome/lighthouse) to audit performance, accessibility, and SEO.
   ### Steps
   1. Start the frontend: npm run dev
   2. Run lighthouse: 
   npm run lighthouse        # test local dev
   npm run lighthouse:prod   # test deployed site
   3. Report is stored under frontend folder > lighthouse-report.html  (set on package.json file)
   4. Documented under Tests folder -> performance.md file

## Running Cypress Tests 
We use Cypress for end-to-end testing
   ### Steps
   1. Start the frontend folder: npm run dev
   2. Run cypress: npm run cypress inside frontend folder
   cypress.config.js under frontend folder is for configuration and 
   write the e2e tests in spec.cy.js under cypress>e2e folder on frontend folder
   (note while testing change the emails and passwords under the cypress code tests folder)