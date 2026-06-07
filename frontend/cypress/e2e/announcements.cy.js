/* eslint-disable no-undef */

describe('template spec', () => {
  it('passes', () => {
    cy.visit(Cypress.env("FRONTEND_URL"))
    cy.contains('HOME')
  })
})


//Announcements
/* eslint-disable no-undef */

describe("Announcements Management Tests", () => {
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
  //  Admin: create, edit, delete announcement
  // ========================================
  it(" Admin can create, update, and delete announcements", function () {
    login();
    detectAdmin();

    cy.get("@isAdmin").then((isAdmin) => {
      if (!isAdmin) {
        cy.log("User is not Admin. Skipping Admin tests.");
        return;
      }

      cy.contains("Admin Actions").click();

      // Pause for manual announcement input
      cy.log(
        "Please manually enter new announcement details, then click Resume."
      );
      cy.pause();

      // Verify the new announcement exists (after manual input)
      cy.contains("Test Announcement").should("exist");

      // Edit Announcement
      // Ask the user to manually open the edit screen
      cy.log(
        'Please click the Edit icon for the updating announcement, then click "Resume" in the Cypress runner.'
      );
      cy.pause(); // User clicks edit button to navigate to edit screen

      // Verify the update was successful
      cy.contains("Updated At", {
        timeout: 15000,
      }).should("be.visible");

      // Delete Announcement
      // Ask the user to manually delete the announcement
      cy.log(
        'Please delete the "Test Announcement" in the UI, then click Resume to continue.'
      );
      cy.pause(); // Cypress will stop here until you click the "Resume" button in the Test Runner

      // After resuming, verify that the announcement is gone
      cy.contains("Test Announcement").should("not.exist");
    });
  });

  // ========================================
  // Member/Volunteer: view announcements only
  // ========================================
  it("Member/Volunteer can view announcements but cannot see action buttons", function () {
    login();

    // Check if the user is a Admin first
    // Safely check if Admin Actions exists without failing
    cy.get('body').then(($body) => {
      if ($body.find('button:contains("Admin Actions")').length > 0) {
        cy.log('User is Admin. Skipping this check.');
        return;
      }

      // Member/Volunteer path
      cy.contains("Announcements").click();

      // Ensure create/edit/delete buttons are not visible
      cy.contains("Create Announcement").should("not.exist");
      cy.get('[data-testid="edit-announcement"]').should("not.exist");
      cy.get('[data-testid="delete-announcement"]').should("not.exist");
    });
  });

  // ========================================
  // Staff: manage announcements with restricted access
  // ========================================
  it("Staff can create, update, delete announcements but cannot access Manage Admins", function () {
    login();

    // Detect if user is Staff (not Admin)
    cy.contains("Admin Actions").then(($btn) => {
      const isStaff = $btn.length > 0;
      if (!isStaff) {
        cy.log("User is not Staff or Admin. Skipping this test.");
        return;
      }

      cy.contains("Admin Actions").click();

      // Pause for manual announcement input
      cy.log(
        "Please manually create a new announcement (Admin Test Announcement) and then click Resume."
      );
      cy.pause();

      // Verify the new announcement exists
      cy.contains("Admin Test Announcement").should("exist");

      // Edit Announcement – manual navigation first
      cy.log(
        "Please click the Edit icon to open the edit screen, then click Resume."
      );
      cy.pause();

      // After resuming, verify update timestamp appears
      cy.contains("Updated At", { timeout: 15000 }).should("be.visible");

      // Delete Announcement – manual delete
      cy.log(
        'Please delete the "Admin Test Announcement" in the UI, then click Resume to continue.'
      );
      cy.pause();

      // Verify deletion
      cy.contains("Admin Test Announcement").should("not.exist");

      // Check that Manage Admins is not accessible (unless Super Admin)
      // Click the Admin Actions item inside the dropdown
      cy.contains("Admin Actions").click();
      cy.contains("Manage Roles").click();

      // Now verify the menu options inside the Admin Actions page
      cy.contains("Manage Admins").should("not.exist");
      cy.contains("Manage Volunteers").should("exist");
      cy.contains("Manage Members").should("exist");
    });
  });
});
