/* eslint-disable no-undef */

describe("Invoices Management Tests", () => {
  const baseUrl = Cypress.env("FRONTEND_URL");

  // --------------------------------------
  // Login as Staff before running tests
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
  // 1. View Invoices (Staff)
  // --------------------------------------
  it("should allow staff to view all invoices", () => {
    cy.visit(`${baseUrl}/#/invoices`);
    cy.contains("Manage Invoices", { timeout: 15000 }).should("exist");

    // Table and header checks
    cy.contains("Member").should("exist");
    cy.contains("Event").should("exist");
    cy.contains("Amount").should("exist");

    cy.pause(); // manual inspection of invoice table
  });

  
  // --------------------------------------
  // 2. Add , edit, delete invoice
  // --------------------------------------
  it("Staff can manually create, update, and delete invoices", () => {
    cy.visit(`${baseUrl}/#/invoices`);

    cy.log(
      " You are now on the Invoices page. Cypress is paused for manual actions."
    );
    cy.pause(); // You’ll see your app screen here (no about:blank)

    // --- CREATE ---
    cy.log(
      " Please manually create a new invoice with description 'test', click Add, then click Resume in Cypress."
    );
    cy.pause();

    //  Verify success toast and that 'test' appears in the table
    cy.contains("Invoice added successfully!", { timeout: 10000 }).should(
      "exist"
    );
    cy.contains("test", { timeout: 10000 }).should("exist");

    // --- UPDATE ---
    cy.log(
      " Please manually edit the invoice you just created, change the description to 'updated test', click Save, then Resume."
    );
    cy.pause();

    //  Verify update success and updated text
    cy.contains("Invoice updated successfully!", { timeout: 10000 }).should(
      "exist"
    );
    cy.contains("updated test", { timeout: 10000 }).should("exist");

    // --- DELETE ---
    cy.log(
      " Please delete the invoice with description 'updated test', confirm the dialog, then click Resume."
    );
    cy.pause();

    cy.contains("updated test").should("not.exist");

    cy.log(
      " Manual invoice create, update, and delete test completed successfully."
    );
  });

  // --------------------------------------
  // 3. Export Data
  // --------------------------------------
  it("should export invoice data successfully", () => {
    cy.visit(`${baseUrl}/#/invoices`);

    cy.log(
      " Login and perform Export on invoices"
    );
    cy.pause(); 

    cy.contains("Export Data").click();
    cy.contains("Invoices exported successfully!", { timeout: 10000 }).should(
      "exist"
    );

    cy.pause();
  });

  // --------------------------------------
  // 4. Member View Test
  // --------------------------------------
  it("should allow member to view their own invoices (readonly)", () => {
    // Logout admin
    cy.visit(`${baseUrl}/#/logout`);
    cy.visit(`${baseUrl}/#/signin`);

    cy.get('input[type="email"]', { timeout: 10000 })
      .should("be.visible")
      .type("web1@email.com");

    cy.get('input[type="password"]').should("be.visible").type("web123");

    cy.get('button[type="submit"]').click();

    // Go to member invoices page
    cy.visit(`${baseUrl}/#/member-invoice`);
    cy.contains("Your Invoices", { timeout: 15000 }).should("exist");

    cy.contains("Event").should("exist");
    cy.contains("Amount").should("exist");

    // Confirm no edit buttons
    cy.get("button").should("not.contain", "Edit");
    cy.get("button").should("not.contain", "Delete");

    cy.pause();
  });
});
