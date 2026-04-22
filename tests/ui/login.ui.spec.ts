import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import { TestConfig } from "../../test.config";
import { HomePage } from "../../pages/HomePage";
import { LogoutPage } from "../../pages/LogoutPage";
import { RegistrationPage } from "../../pages/RegistrationPage";
import { faker } from "@faker-js/faker";

test.describe("Login Page", () => {
  let loginPage: LoginPage;
  let testConfig: TestConfig;
  let homePage: HomePage;
  let logoutPage: LogoutPage;
  let registrationPage: RegistrationPage;

  // Setup: Create a test account before running login tests
  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    const tempHome = new HomePage(page);
    const tempConfig = new TestConfig();
    const tempRegistration = new RegistrationPage(page);

    try {
      // Navigate to registration page
      await page.goto(tempConfig.appUrl);
      await tempHome.clickRegisterLink();

      // Fill all registration form fields
      await tempRegistration.enterFirstName("Test");
      await tempRegistration.enterLastName("User");
      await tempRegistration.enterEmail(tempConfig.email);
      await tempRegistration.enterMobileNumber("1234567890");
      await tempRegistration.checkNewsletterSubscription();
      await tempRegistration.enterPassword(tempConfig.password);
      await tempRegistration.enterConfirmPassword(tempConfig.password);
      await tempRegistration.checkPrivacyPolicy();

      // Submit registration
      await tempRegistration.submitRegistrationForm();

      // Wait for success message
      await page.waitForSelector(
        "h1:has-text('Your Account Has Been Created!')",
        { timeout: 10000 },
      );
    } catch (error) {
      console.error("Failed to create test account:", error);
    }

    await context.close();
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    testConfig = new TestConfig();
    homePage = new HomePage(page);
    logoutPage = new LogoutPage(page);
    registrationPage = new RegistrationPage(page);
    await page.goto(testConfig.appUrl);
    await homePage.clickLoginLink();
  });

  test("TC01: should display error message for invalid password", async () => {
    await loginPage.login(testConfig.email, "invalidPassword");
    expect(await loginPage.getErrorMessage()).toBe(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });
  test("TC02: should display error message for invalid email", async () => {
    await loginPage.login("invalidEmail@example.com", testConfig.password);
    expect(await loginPage.getErrorMessage()).toBe(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });

  test("TC03: should login successfully with valid credentials", async ({
    page,
  }) => {
    await loginPage.login(testConfig.email, testConfig.password);
    await expect(page).toHaveURL(
      `${testConfig.appUrl}index.php?route=account/account`,
    );
    await logoutPage.clickLogoutLink();
  });
  test("TC04: should empty email and password fields", async () => {
    await loginPage.fillLoginForm("", "");
    await loginPage.submitLoginForm();
    expect(await loginPage.getErrorMessage()).toBe(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });

  test("TC05: should empty email field", async () => {
    await loginPage.fillLoginForm("", testConfig.password);
    await loginPage.submitLoginForm();
    expect(await loginPage.getErrorMessage()).toBe(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });

  test("TC06: should empty password field", async () => {
    await loginPage.fillLoginForm(testConfig.email, "");
    await loginPage.submitLoginForm();
    expect(await loginPage.getErrorMessage()).toBe(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });

  test("TC07: should display error message for wrong email format", async () => {
    await loginPage.fillLoginForm("invalidEmailFormat", testConfig.password);
    await loginPage.submitLoginForm();
    expect(await loginPage.getErrorMessage()).toBe(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });
});
