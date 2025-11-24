import { login, navigateToDashboard } from '../pageObject/loginObj';

describe('Simple Login and Dashboard Navigation', () => {
  beforeEach(() => {
    // Visit the login page before each test
    cy.visit('https://automationexercise.com');
  });

  it('should login and navigate to dashboard without repetition', () => {
    cy.log('=== TEST START ===');
    
    // Step 1: Login
    login("valid");
    
    // Step 2: Navigate to dashboard
    navigateToDashboard();
    
    // Step 3: Final verification
    cy.url().should('include', 'https://automationexercise.com');
    cy.url().should('not.include', '/login');

    
    cy.log('=== TEST COMPLETED ===');
  });
}); 