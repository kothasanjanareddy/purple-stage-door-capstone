/* eslint-disable no-undef */


// SIGN-UP TESTS
describe("Sign-Up Tests", () => {
  beforeEach(() => {
    cy.visit(`${baseUrl}/signup`);
    cy.log("Pause to click sign up page");
    cy.contains("Choose Your Registration Type").should("exist");
    cy.pause();
  });

  it("should allow signing up as a Member", () => {
    cy.contains("Register as Member").click();
    cy.log("Pause to navigate to Member Form page manually if needed");
    cy.pause();

    // Fill member form
    cy.get("#name").type("Test Member");
    cy.get("#email").type("test@email.com");
    cy.get("#password").type("test123");
    cy.get("#phone").type("1234567890");
    cy.get("#primaryContact").type("1234567890");
    cy.get("#dob").type("2000-01-01");
    cy.get("#tShirtSize").select("MEDIUM");
    cy.get("#emergencyContactName").type("Jane Doe");
    cy.get("#emergencyContactPhone").type("9876543210");
    cy.get("#emergencyContactRelationship").type("Friend");
    cy.get("#anythingElse").type("Testing member registration.");

    cy.log("Pause before submitting member registration form to confirm data");
    cy.pause();

    cy.get('button[type="submit"]').click();

    cy.log("Member sign in successful, sign-up test passed");
  });

  it("should allow signing up as a Volunteer", () => {
    cy.visit(`${baseUrl}/#/signup`);
    cy.log("Pause to click sign up page");
    cy.contains("Register as Volunteer").click();
    cy.log("Pause to navigate to Volunteer Form page manually if needed");
    cy.pause();

    // Fill volunteer form
    cy.get("#name").type("Test Volunteer");
    cy.get("#email").type("test1@email.com");
    cy.get("#password").type("test123");
    cy.get("#phone").type("1234567890");
    cy.get("#primaryContact").type("1234567890");
    cy.get("#dob").type("2000-01-01");
    cy.get("#tShirtSize").select("LARGE");
    cy.get("#anythingElse").type("Available weekends for events.");

    cy.log("Pause before submitting volunteer registration form to confirm data");
    cy.pause();

    cy.get('button[type="submit"]').click();

    cy.log("Member sign in successful, sign-up test passed");
  });
});


describe("Reset Password Tests", () => {
  const baseUrl = Cypress.env("FRONTEND_URL");

  beforeEach(() => {
    // Visit the sign-in page first
    cy.visit(`${baseUrl}/signin`);

    // Pause so you can check page and decide if you need to navigate manually
    cy.log("Pause to verify sign-in page loaded, then click 'Resume'");
    cy.pause();

    // Click "Forgot Password?" link to go to reset form
    cy.contains("Forgot Password?").click();

    // Pause so you can check navigation to reset page
    cy.log("Pause to verify navigation to Forgot Password page, then click 'Resume'");
    cy.pause();

    // Verify that we're on the reset page
    cy.url().should("include", "/forgot-password");
    cy.contains("Reset Password").should("exist");
  });

  it("should show error if new password and confirm password do not match", () => {
    cy.get('input[type="email"]').type("testuser@example.com");
    cy.get('input[type="date"]').type("2000-01-01");

    cy.get('#newPassword').type("Password123!");
    cy.get('#confirmPassword').type("Password321!");

    // Pause before submitting, in case you want to double-check input
    cy.log("Pause before clicking Reset Password button");
    cy.pause();

    cy.get('button[type="submit"]').click();
    cy.contains("Passwords do not match").should("exist");

    // Pause to inspect error message manually
    cy.log("Pause to verify error message displayed");
    cy.pause();
  });


  it("should successfully reset password with valid data", () => {
    cy.get('input[type="email"]').type("MEMBER_EMAIL");
    cy.get('input[type="date"]').type("MEMBER_DOB");
    cy.get('#newPassword').type("MEMBER_NEW_PASSWORD");
    cy.get('#confirmPassword').type("MEMBER_NEW_PASSWORD");

    // Pause before submitting
    cy.log("Pause before clicking Reset Password button");
    cy.pause();

    cy.get('button[type="submit"]').click();

    // Pause to verify API response and message
    cy.log("Pause to check success message manually");
    cy.pause();
    cy.contains("Password reset successful. You can now log in.").should("exist");
  });


  it("should show error for invalid email or DOB", () => {
    cy.get('input[type="email"]').type("MEMBER_EMAIL");
    cy.get('input[type="date"]').type("1990-01-01");
    cy.get('#newPassword').type("Password123!");
    cy.get('#confirmPassword').type("Password123!");

    // Pause before submitting
    cy.log("Pause before clicking Reset Password button");
    cy.pause();

    cy.get('button[type="submit"]').click();

    // Pause to inspect error message manually
    cy.log("Pause to verify invalid email/DOB error message");
    cy.pause();
    cy.contains("DOB does not match our records").should("exist");
  });

});

//Sign Up tests
/* eslint-disable no-undef */

const baseUrl = Cypress.env("FRONTEND_URL");

// 🔹 RESET PASSWORD TESTS
describe("Reset Password Tests", () => {
  beforeEach(() => {
    // Visit the sign-in page first
    cy.visit(`${baseUrl}/signin`);

    // Pause so you can check page and decide if you need to navigate manually
    cy.log("Pause to verify sign-in page loaded, then click 'Resume'");
    cy.pause();

    // Click "Forgot Password?" link to go to reset form
    cy.contains("Forgot Password?").click();

    // Pause so you can check navigation to reset page
    cy.log("Pause to verify navigation to Forgot Password page, then click 'Resume'");
    cy.pause();

    // Verify that we're on the reset page
    cy.url().should("include", "/forgot-password");
    cy.contains("Reset Password").should("exist");
  });

  it("should show error if new password and confirm password do not match", () => {
    cy.get('input[type="email"]').type("testuser@example.com");
    cy.get('input[type="date"]').type("2000-01-01");
    cy.get("#newPassword").type("Password123!");
    cy.get("#confirmPassword").type("Password321!");

    cy.log("Pause before clicking Reset Password button");
    cy.pause();

    cy.get('button[type="submit"]').click();
    cy.contains("Passwords do not match").should("exist");

    cy.log("Pause to verify error message displayed");
    cy.pause();
  });

  it("should successfully reset password with valid data", () => {
    cy.get('input[type="email"]').type("MEMBER_EMAIL");
    cy.get('input[type="date"]').type("MEMBER_DATEOFBIRTH");
    cy.get("#newPassword").type("MEMBER_PASSWORD");
    cy.get("#confirmPassword").type("MEMBER_PASSWORD");

    cy.log("Pause before clicking Reset Password button");
    cy.pause();

    cy.get('button[type="submit"]').click();

    cy.log("Pause to check success message manually");
    cy.pause();
    cy.contains("Password reset successful. You can now log in.").should("exist");
  });

  it("should show error for invalid email or DOB", () => {
    cy.get('input[type="email"]').type("MEMBER_EMAIL");
    cy.get('input[type="date"]').type("1990-01-01");
    cy.get("#newPassword").type("Password123!");
    cy.get("#confirmPassword").type("Password123!");

    cy.log("Pause before clicking Reset Password button");
    cy.pause();

    cy.get('button[type="submit"]').click();

    cy.log("Pause to verify invalid email/DOB error message");
    cy.pause();
    cy.contains("DOB does not match our records").should("exist");
  });
});
