//Events Tests

/* eslint-disable no-undef */

describe("Events Management Tests", () => {
  const baseUrl = Cypress.env("FRONTEND_URL");

  // Reusable login function with manual input
  const login = () => {
    cy.visit(baseUrl);
    cy.contains("Sign In").click();
    cy.url().should("include", "/signin");

    // Pause for manual input
    cy.log("Please manually enter your login credentials and click Resume.");
    cy.pause();
  };

  // Detect if user is Admin
  const detectAdmin = () => {
    cy.contains("Admin Actions").then(($btn) => {
      const isAdmin = $btn.length > 0;
      cy.wrap(isAdmin).as("isAdmin");
    });
  };

  // ========================================
  //  Admin: create, edit, delete event
  // ========================================
  it("Admin can create, update, and delete events", function () {
    login();
    detectAdmin();

    cy.get("@isAdmin").then((isAdmin) => {
      if (!isAdmin) {
        cy.log("User is not Admin. Skipping Admin tests.");
        return;
      }

      cy.contains("Admin Actions").click();

      // Pause for manual event creation
      cy.log(
        "Please manually create a new event (Test Event), then click Resume."
      );
      cy.pause();

      // Verify the new event exists
      cy.contains("Test Event", { timeout: 10000 }).should("exist");

      // Edit Event – manual navigation
      cy.log(
        'Please click the Edit icon for the event, then click "Resume" in the Cypress runner. (Test Event Updated)'
      );
      cy.pause();

      // Verify the update was successful
      cy.contains("Test Event Updated").should('exist');

      // Delete Event – manual delete
      cy.log(
        'Please delete the "Test Event" in the UI, then click Resume to continue.'
      );
      cy.pause();

      // Verify deletion
      cy.contains("Test Event").should("not.exist");
    });
  });

  // ========================================
  // Member/Volunteer: view events only
  // ========================================
  it("Member/Volunteer can view events but cannot see action buttons", function () {
    login();

    cy.get("body").then(($body) => {
      if ($body.find('button:contains("Admin Actions")').length > 0) {
        cy.log("User is Admin. Skipping this check.");
        return;
      }

      cy.contains("Events").click();

      // Ensure create/edit/delete buttons are not visible
      cy.contains("Create Event").should("not.exist");
      cy.get('[data-testid="edit-event"]').should("not.exist");
      cy.get('[data-testid="delete-event"]').should("not.exist");
    });
  });

  // ========================================
  // Staff: manage events with restricted access
  // ========================================
  it("Staff can create, update, delete events but cannot access Manage Admins", function () {
    login();

    cy.contains("Admin Actions").then(($btn) => {
      const isStaff = $btn.length > 0;
      if (!isStaff) {
        cy.log("User is not Staff or Admin. Skipping this test.");
        return;
      }

      cy.contains("Admin Actions").click();

      // Pause for manual event creation
      cy.log(
        "Please manually create a new event (Staff Test Event), then click Resume."
      );
      cy.pause();

      // Verify the new event exists
      cy.contains("Staff Test Event").should("exist");

      // Edit Event – manual navigation
      cy.log(
        "Please click the Edit icon for the event, then click Resume. (Staff Test Event Updated)"
      );
      cy.pause();

      // Verify the update was successful
      cy.contains("Test Event Updated").should('exist');

      // Delete Event – manual delete
      cy.log(
        'Please delete the "Staff Test Event" in the UI, then click Resume.'
      );
      cy.pause();

      // Verify deletion
      cy.contains("Staff Test Event").should("not.exist");

      // Check restricted admin access
      cy.contains("Admin Actions").click();
      cy.contains("Manage Roles").click();
      cy.contains("Manage Admins").should("not.exist");
      cy.contains("Manage Volunteers").should("exist");
      cy.contains("Manage Members").should("exist");
    });
  });
});
