export class TestConfig {
  // Base URL of the application under test
  appUrl = "https://tutorialsninja.com/demo/";

  // Static test email to be used across all tests
  private static readonly testEmail = `testuser_${Date.now()}@example.com`;
  private static readonly testPassword = "Test@123";

  // Getters to ensure same email is used across all test instances
  get email(): string {
    return TestConfig.testEmail;
  }

  get password(): string {
    return TestConfig.testPassword;
  }
}
