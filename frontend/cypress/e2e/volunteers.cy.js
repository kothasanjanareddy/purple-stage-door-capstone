/* eslint-disable no-undef */

describe("Volunteer Attendance Flow", () => {
  const baseUrl = Cypress.env("FRONTEND_URL");

  before(() => {
    cy.log("Navigate to Sign In page");
    cy.visit(`${baseUrl}/signin`);

    // Wait for React Router to settle (handles hash URLs like #/signin)
    cy.location("hash", { timeout: 10000 }).should("include", "signin");

    // Give yourself time to manually navigate if needed
    cy.log("Pause if not on Sign In page — manually go there and click Resume");
    cy.pause();

    // Wait for inputs to appear
    cy.get('input[type="email"]', { timeout: 10000 }).should("be.visible");

    // Step 2: Log in
    cy.get('input[type="email"]').type("VOLUNTEER_EMAIL");
    cy.get('input[type="password"]').type("VOLUNTEER_PASSWORD");
    cy.get('button[type="submit"]').click();

    cy.log("Pause to verify successful login");
    cy.pause();

  });

  it("should check in and check out from attendance form", () => {
    // Step 3: Go to profile page
    cy.log("Pause to navigate to profile manually if needed");
    cy.pause();

    // Click Add and View Attendance
    cy.contains("View and Add Attendance").should("exist").click();

    // Verify EventsAttendance form loaded
    cy.contains("Event Attendance").should("exist");

    // Step 4: Select event
    cy.get("select").first().select(1); // assumes dropdown exists
    cy.log("Pause to verify event selected");
    cy.pause();

    // Step 7: Verify record added in attendance table
    cy.get("table").should("contain", "Checked In").and("contain", "Checked Out");
  });
});


describe("Volunteer Portal Tests", () => {
  const baseUrl = Cypress.env("FRONTEND_URL");

  // ------------------------
  // Login before all tests
  // ------------------------
  before(() => {
    cy.visit(`${baseUrl}/#/signin`);

    cy.get('input[type="email"]', { timeout: 10000 })
      .should("be.visible")
      .type("VOLUNTEER_EMAIL");

    cy.get('input[type="password"]')
      .should("be.visible")
      .type("VOLUNTEER_PASSWORD");

    cy.get('button[type="submit"]').click();

    cy.url({ timeout: 10000 }).should("not.include", "signin");
    cy.contains("HOME", { timeout: 10000 }).should("exist");
  });

  // ------------------------
  // 1. View Profile + Edit Profile
  // ------------------------
  it("should view profile and allow editing", () => {
    cy.visit(`${baseUrl}/#/volunteer-profile/me`);

    // Wait for profile content
    cy.contains("VOLUNTEER PROFILE", { timeout: 15000 }).should("exist");
    cy.contains("Email").should("exist");
    cy.contains("Phone").should("exist");

    // Pause to manually confirm profile page
    cy.pause();

    // ------------------------
    // Edit profile directly from profile page
    // ------------------------
    cy.contains("Edit Details", { timeout: 15000 })
      .should("be.visible")
      .click();

    cy.url({ timeout: 10000 }).should("include", "/volunteer-form");

    cy.contains("Edit Volunteer", { timeout: 10000 }).should("exist");

    // Edit a field (example: phone)
    // Update phone number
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
  it("should allow volunteer to view announcements", () => {
    cy.visit(`${baseUrl}/#/announcements`);
    cy.url({ timeout: 10000 }).should("include", "/announcements");
    cy.contains("Announcements", { timeout: 10000 }).should("exist");
    cy.pause();
  });

  // ------------------------
  // 3. Events Test
  // ------------------------
  it("should allow volunteer to view events", () => {
    cy.visit(`${baseUrl}/#/event`);
    cy.url({ timeout: 10000 }).should("include", "/event");
    cy.contains("UPCOMING EVENTS", { timeout: 10000 }).should("exist");
    cy.pause();
  });

});
