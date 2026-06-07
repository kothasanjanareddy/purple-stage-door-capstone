/* eslint-disable no-undef */

describe("Admin Portal Tests", () => {
  const baseUrl = Cypress.env("FRONTEND_URL");

  // ------------------------
  // Login before all tests
  // ------------------------
  before(() => {
    cy.visit(`${baseUrl}/#/signin`);

    cy.get('input[type="email"]', { timeout: 10000 })
      .should("be.visible")
      .type("ADMIN_EMAIL");

    cy.get('input[type="password"]')
      .should("be.visible")
      .type("ADMIN_PASSWORD");

    cy.get('button[type="submit"]').click();

    cy.url({ timeout: 10000 }).should("not.include", "signin");
    cy.contains("HOME", { timeout: 10000 }).should("exist");
  });

  // ------------------------
  // 1. View Profile + Edit Profile
  // ------------------------
  it("should view admin profile and allow editing", () => {
    cy.visit(`${baseUrl}/#/admin-profile/me`);

    // Wait for profile content
    cy.contains("ADMIN PROFILE", { timeout: 15000 }).should("exist");
    cy.contains("Email").should("exist");
    cy.contains("Phone").should("exist");

    // Pause to manually confirm profile page
    cy.pause();

    // Edit profile directly from profile page
    cy.contains("Edit Details", { timeout: 15000 })
      .should("be.visible")
      .click();

    cy.url({ timeout: 10000 }).should("include", "/admin-form");

    cy.contains("Edit Admin", { timeout: 10000 }).should("exist");

    // Edit a field (example: phone)
    cy.get('input[name="phone"]', { timeout: 10000 })
      .focus()
      .type("{selectall}{del}") // clear existing value
      .type("123-456-7890");

    // Pause for manual inspection before submitting
    cy.pause();

    // Click Update button
    cy.get('button[type="submit"]', { timeout: 10000 }).click();

    // Pause to inspect changes
    cy.pause();
  });

  // ------------------------
  // 2. Announcements Test
  // ------------------------
  it("should allow admin to view announcements", () => {
    cy.visit(`${baseUrl}/#/announcements`);
    cy.url({ timeout: 10000 }).should("include", "/announcements");
    cy.contains("Announcements", { timeout: 10000 }).should("exist");
    cy.pause();
  });

  // ------------------------
  // 3. Events Test
  // ------------------------
  it("should allow admin to view events", () => {
    cy.visit(`${baseUrl}/#/event`);
    cy.url({ timeout: 10000 }).should("include", "/event");
    cy.contains("UPCOMING EVENTS", { timeout: 10000 }).should("exist");
    cy.pause();
  });
});
