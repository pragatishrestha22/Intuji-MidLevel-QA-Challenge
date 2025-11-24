import { login, navigateToDashboard } from '../pageObject/loginObj';

describe('Fixed Login Test', () => {
  beforeEach(() => {
    // Visit the login page before each test
    cy.visit('https://automationexercise.com');
  });

  it('should login successfully and navigate to dashboard', () => {
    // Log in with valid credentials
    login("valid");
    
    navigateToDashboard();
  });

  it('should login successfully without header dependency', () => {
    // Log in with valid credentials
    login("valid");
    
    

    
    // Verify agency cards are present (this is the reliable indicator)
    cy.get('div[class="flex items-center px-4 py-3 border border-base-20 rounded-xl"]')
      .should('have.length.at.least', 1);
  });
}); 