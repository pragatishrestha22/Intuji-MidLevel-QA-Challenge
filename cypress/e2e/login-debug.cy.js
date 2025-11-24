import { login } from '../pageObject/loginObj';

describe('Login Debug Test', () => {
  beforeEach(() => {
    // Visit the login page before each test
    cy.visit('https://automationexercise.com');
  });

  it('should debug the login process and find correct selectors', () => {
    // Log in with valid credentials
    login("valid");
    
    // Debug: Log the current URL
    cy.url().then((url) => {
      cy.log(`Current URL: ${url}`);
    });
    
    // Debug: Check what elements are present on the page
    cy.get('body').then(($body) => {
      cy.log('Checking for header elements...');
      
      // Check for various possible header selectors
      const headerSelectors = [
        'h1[class="my-agencies-header"]',
        '.my-agencies-header',
        'h1:contains("My Agencies")',
        'h1:contains("Agencies")',
        '[data-testid="my-agencies-header"]',
        'h1',
        '.header',
        '[class*="header"]'
      ];
      
      headerSelectors.forEach(selector => {
        const elements = $body.find(selector);
        if (elements.length > 0) {
          cy.log(`Found ${elements.length} element(s) with selector: ${selector}`);
          cy.log(`Text content: ${elements.first().text()}`);
        }
      });
      
      // Check for agency cards
      const agencyCards = $body.find('div[class="flex items-center px-4 py-3 border border-base-20 rounded-xl"]');
      cy.log(`Found ${agencyCards.length} agency card(s)`);
      
      if (agencyCards.length > 0) {
        cy.log('Agency cards are present, page is loaded correctly');
      } else {
        cy.log('No agency cards found, checking for other elements');
        
        // Check for any div elements that might be agency cards
        const allDivs = $body.find('div');
        cy.log(`Total div elements on page: ${allDivs.length}`);
        
        // Look for divs with classes that might be agency cards
        const possibleAgencyCards = $body.find('div[class*="flex"], div[class*="border"], div[class*="rounded"]');
        cy.log(`Found ${possibleAgencyCards.length} divs with flex/border/rounded classes`);
      }
    });
    
    
    
    // If agency cards are present, the page is loaded correctly
    cy.get('div[class="flex items-center px-4 py-3 border border-base-20 rounded-xl"]', { timeout: 15000 })
      .should('have.length.at.least', 1);
  });
}); 