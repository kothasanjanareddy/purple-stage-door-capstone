/* eslint-disable no-undef */

describe("Google Forms Management Tests", () => {
  const baseUrl = Cypress.env("FRONTEND_URL");

  // --------------------------------------
  // 1. Login as Staff before running tests
  // --------------------------------------
  before(() => {
    cy.visit(`${baseUrl}/#/signin`);

    cy.get('input[type="email"]', { timeout: 10000 })
      .should("be.visible")
      .type("STAFF_EMAIL");

    cy.get('input[type="password"]').should("be.visible").type("STAFF_PASSWORD");

    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 10000 }).should("not.include", "signin");
    cy.contains("HOME", { timeout: 10000 }).should("exist");
  });

  // --------------------------------------
  // 2. View Google Forms
  // --------------------------------------
  it("should allow staff to view all Google Forms", () => {
    cy.visit(`${baseUrl}/#/googleForms`);
    cy.contains("Manage Google Forms", { timeout: 15000 }).should("exist");

    cy.log(" Viewing list of Google Forms...");
    cy.contains("Title").should("exist");
    cy.contains("Form Link").should("exist");

    cy.pause(); // pause for manual inspection
  });

  // --------------------------------------
  // 3. Add, Edit, and Delete Google Form (Manual Sunny-day test)
  // --------------------------------------
  it("Staff can manually create, update, and delete a Google Form", () => {
    cy.visit(`${baseUrl}/#/googleForms`);

    cy.log(" You are now on the Google Forms management page.");
    cy.pause(); // you’ll see the page inside Cypress runner

    // --- CREATE ---
    cy.log("Please manually add a new Google Form (fill fields and click 'Add' name it test). Then click Resume.");
    cy.pause();

    cy.contains("test", { timeout: 10000 }).should("exist");

    // --- EDIT ---
    cy.log("Please manually edit the Google Form (update title = updated test) and click 'Save'. Then click Resume.");
    cy.pause();

    cy.contains("updated test", { timeout: 10000 }).should("exist");

    // --- DELETE ---
    cy.log("Please delete the Google Form you created, confirm the dialog, then click Resume.");
    cy.pause();

    cy.contains("updated test", { timeout: 10000 }).should("not.exist");

    cy.log(" Manual Google Form create, update, and delete test completed successfully.");
  });
});
