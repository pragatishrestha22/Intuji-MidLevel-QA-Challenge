class LoginPage {
  input(selector, value) {
    cy.get(selector, { timeout: 10000 })
      .should('be.visible')
      .clear()
      .type(value)
      .should('have.value', value);
  }

  button(selector) {
    cy.get(selector, { timeout: 10000 })
      .should('be.visible')
      .click();
  }
}

class MyAgenciesPage {
  static selectors = {
    agencyCard: 'div[class="flex items-center px-4 py-3 border border-base-20 rounded-xl"]',
    openDashboardButton: 'button:contains("Open Dashboard")'
  };

  static waitForPageLoad() {
    cy.log('Waiting for My Agencies page to load...');
    cy.url({ timeout: 30000 }).should('include', '/my-agencies');
    cy.wait(2000);
    cy.get(this.selectors.agencyCard, { timeout: 15000 }).should('have.length.at.least', 1);
    cy.log('My Agencies page loaded successfully');
  }

  static clickFirstAgencyDashboard() {
    this.waitForPageLoad();
    
    // Set up intercept for the switch-agency API call
    cy.intercept('POST', '**/api/v1/switch-agency').as('switchAgency');
    
    cy.log('Clicking first agency dashboard button...');
    cy.get(this.selectors.agencyCard)
      .first()
      .within(() => {
        cy.contains('button', 'Open Dashboard')
          .should('be.visible')
          .click();
      });
    
    // Wait for the switch-agency API call to complete
    cy.log('Waiting for switch-agency API call to complete...');
    cy.wait('@switchAgency', { timeout: 15000 }).then((interception) => {
      cy.log(`Switch agency API call completed with status: ${interception.response.statusCode}`);
    });
    
    // Additional wait for navigation
    cy.log('Waiting for navigation to complete...');
    cy.wait(2000);
  }

  static clickAgencyDashboardByName(agencyName) {
    this.waitForPageLoad();
    cy.contains(this.selectors.agencyCard, agencyName)
      .should('be.visible')
      .within(() => {
        cy.contains('button', 'Open Dashboard')
          .should('be.visible')
          .click();
      });
  }

  static clickAgencyDashboardByIndex(index = 0) {
    this.waitForPageLoad();
    cy.get(this.selectors.agencyCard)
      .should('have.length.at.least', index + 1)
      .eq(index)
      .within(() => {
        cy.contains('button', 'Open Dashboard')
          .should('be.visible')
          .click();
      });
  }

  static verifyDashboardRedirect() {
    cy.log('Verifying dashboard redirect...');
    
    // Wait for URL to change to dashboard (with longer timeout)
    cy.url({ timeout: 30000 }).should('include', '/dashboard');
    cy.log('URL successfully changed to dashboard');
    
    // Wait for page to load completely
    cy.wait(3000);
    
    // Verify we're not on the login or my-agencies page
    cy.url().should('not.include', '/login');
    cy.url().should('not.include', '/my-agencies');
    
    // Check for dashboard indicators with better logic
    cy.get('body', { timeout: 15000 }).then(($body) => {
      const dashboardIndicators = [
        'h1[class="dashboard-header"]',
        '.dashboard-header',
        'h1:contains("Dashboard")',
        '[data-testid="dashboard-header"]',
        'h1',
        '.header',
        '[class*="dashboard"]',
        '[class*="Dashboard"]',
        'nav',
        'aside',
        '.sidebar'
      ];
      
      let foundDashboard = false;
      
      for (const selector of dashboardIndicators) {
        if ($body.find(selector).length > 0) {
          cy.log(`Found dashboard indicator with selector: ${selector}`);
          cy.get(selector, { timeout: 15000 }).should('be.visible');
          foundDashboard = true;
          break;
        }
      }
      
      if (!foundDashboard) {
        // If no specific dashboard elements found, just verify URL and page has loaded
        cy.log('No specific dashboard indicator found, but URL is correct');
        cy.get('body').should('be.visible');
        cy.url().should('include', '/dashboard');
      }
    });
    
    // Final verification - ensure we're actually on dashboard page
    cy.log('Successfully redirected to dashboard page');
  }

  static getAvailableAgencies() {
    this.waitForPageLoad();
    return cy.get(this.selectors.agencyCard).then(($agencies) => {
      const agencies = [];
      $agencies.each((index, element) => {
        const agencyName = Cypress.$(element).text().trim();
        agencies.push(agencyName);
      });
      return agencies;
    });
  }

  static getAgencyCount() {
    this.waitForPageLoad();
    return cy.get(this.selectors.agencyCard).then(($agencies) => {
      return $agencies.length;
    });
  }

  static agencyExists(agencyName) {
    this.waitForPageLoad();
    return cy.contains(this.selectors.agencyCard, agencyName).then(($element) => {
      return $element.length > 0;
    });
  }
}

// Main login function
export function login(value) {
  cy.log('Starting login process...');
  const filePath = 'cypress/fixtures/login.json';

  cy.readFile(filePath).then((response) => {
    const emailSelector = 'input[name="email"]';
    const passwordSelector = 'input[name="password"]';
    const loginButtonSelector = 'button[type="button"].group';

    const loginP = new LoginPage();
    
    cy.log('Entering credentials...');
    loginP.input(emailSelector, response.email);
    loginP.input(passwordSelector, response.password);
    
    cy.log('Clicking login button...');
    loginP.button(loginButtonSelector);

    // Wait for any potential login errors or success messages
    cy.log('Waiting for login response...');
    cy.wait(3000); // Give time for login processing
    
    // Check for login errors first
    cy.get('body').then(($body) => {
      const errorElements = $body.find('[class*="error"], [class*="Error"], [class*="alert"], [class*="danger"], [class*="warning"]');
      if (errorElements.length > 0) {
        cy.log('Login error detected - checking error messages...');
        errorElements.each((index, element) => {
          const $element = Cypress.$(element);
          const text = $element.text().trim();
          if (text && text.length > 0) {
            cy.log(`Error message ${index}: ${text}`);
          }
        });
      }
    });
    
    // Check current URL and handle different scenarios
    cy.url().then((currentUrl) => {
      cy.log(`Current URL after login attempt: ${currentUrl}`);
      
      if (currentUrl.includes('/my-agencies')) {
        cy.log('Already on My Agencies page - login successful');
        cy.wait(2000);
      } else if (currentUrl.includes('/login')) {
        cy.log('Still on login page - checking for login issues...');
        
        // Check if there are any validation errors or login failures
        cy.get('body').then(($body) => {
          const errorMessages = $body.find('[class*="error"], [class*="Error"], [class*="invalid"], [class*="failed"]');
          if (errorMessages.length > 0) {
            cy.log('Login validation errors found:');
            errorMessages.each((index, element) => {
              const $element = Cypress.$(element);
              const text = $element.text().trim();
              if (text && text.length > 0) {
                cy.log(`Error ${index}: ${text}`);
              }
            });
          }
        });
        
        // Try to click login button again if still on login page
        cy.log('Attempting to click login button again...');
        cy.get(loginButtonSelector, { timeout: 10000 })
          .should('be.visible')
          .click();
        
        // Wait for redirect after second attempt
        cy.log('Waiting for redirect after second login attempt...');
        cy.url({ timeout: 30000 }).should('include', '/my-agencies');
      } else {
        cy.log(`Unexpected URL after login: ${currentUrl}`);
        // Wait a bit more and check again
        cy.wait(2000);
        cy.url({ timeout: 30000 }).should('include', '/my-agencies');
      }
    });
    
    cy.log('Waiting for redirect to My Agencies page...');
    cy.url({ timeout: 30000 }).should('include', '/my-agencies');
    cy.wait(2000);
    
    cy.log('Verifying My Agencies page loaded...');
    cy.get('div[class="flex items-center px-4 py-3 border border-base-20 rounded-xl"]', { timeout: 15000 })
      .should('have.length.at.least', 1);
    
    cy.log('Login completed successfully');
  });
}

// Navigation functions
export function navigateToDashboard() {
  cy.log('Starting navigation to first agency dashboard');
  MyAgenciesPage.clickFirstAgencyDashboard();
  MyAgenciesPage.verifyDashboardRedirect();
  cy.log('Successfully navigated to first agency dashboard');
}

export function navigateToSpecificAgencyDashboard(agencyName) {
  cy.log(`Starting navigation to ${agencyName} agency dashboard`);
  MyAgenciesPage.clickAgencyDashboardByName(agencyName);
  MyAgenciesPage.verifyDashboardRedirect();
  cy.log(`Successfully navigated to ${agencyName} agency dashboard`);
}

export function navigateToDashboardByIndex(index = 0) {
  cy.log(`Starting navigation to agency dashboard at index ${index}`);
  MyAgenciesPage.clickAgencyDashboardByIndex(index);
  MyAgenciesPage.verifyDashboardRedirect();
  cy.log(`Successfully navigated to agency dashboard at index ${index}`);
}

export function getAvailableAgencies() {
  return MyAgenciesPage.getAvailableAgencies();
}

export function getAgencyCount() {
  return MyAgenciesPage.getAgencyCount();
}

export function agencyExists(agencyName) {
  return MyAgenciesPage.agencyExists(agencyName);
}

// Complete flow function - login and navigate to first agency dashboard
export function loginAndNavigateToDashboard() {
  cy.log('Starting complete flow: login and navigate to first agency dashboard');
  login("valid");
  navigateToDashboard();
  cy.log('Complete flow finished: user is now on dashboard page');
}

// Complete flow function - login and navigate to specific agency
export function loginAndNavigateToSpecificAgency(agencyName) {
  cy.log(`Starting complete flow: login and navigate to ${agencyName} agency dashboard`);
  login("valid");
  navigateToSpecificAgencyDashboard(agencyName);
  cy.log(`Complete flow finished: user is now on ${agencyName} dashboard page`);
}

// Complete flow function - login and navigate by index
export function loginAndNavigateByIndex(index = 0) {
  cy.log(`Starting complete flow: login and navigate to agency dashboard at index ${index}`);
  login("valid");
  navigateToDashboardByIndex(index);
  cy.log(`Complete flow finished: user is now on dashboard page at index ${index}`);
}

// Alternative login function with API interception (use if needed)
export function loginWithAPIIntercept(value) {
  const filePath = 'cypress/fixtures/login.json';

  cy.readFile(filePath).then((response) => {
    // Define CSS selectors
    const emailSelector = 'input[name="email"]';
    const passwordSelector = 'input[name="password"]';
    const loginButtonSelector = 'button[type="button"].group';

    // Create login page instance
    const loginP = new LoginPage();
    
    // Input email and password
    loginP.input(emailSelector, response.email);
    loginP.input(passwordSelector, response.password);

    // Set up intercept for login API request with multiple possible endpoints
    cy.intercept('POST', '**/api/login').as('loginRequest');
    cy.intercept('POST', '**/login').as('loginRequestAlt');
    cy.intercept('POST', '**/auth/login').as('loginRequestAuth');
    cy.intercept('POST', '**/api/auth/login').as('loginRequestApiAuth');
    cy.intercept('POST', '**/api/v1/login').as('loginRequestV1');
    cy.intercept('POST', '**/api/v1/auth/login').as('loginRequestV1Auth');

    // Click the login button
    loginP.button(loginButtonSelector);

    // Try to wait for any of the possible API requests, but don't fail if none occur
    cy.wait(['@loginRequest', '@loginRequestAlt', '@loginRequestAuth', '@loginRequestApiAuth', '@loginRequestV1', '@loginRequestV1Auth'], { timeout: 15000 })
      .then((interceptions) => {
        // Log which request was intercepted (if any)
        const successfulInterception = interceptions.find(interception => interception !== null);
        if (successfulInterception) {
          cy.log(`Login API request intercepted: ${successfulInterception.request.url}`);
          cy.log(`Response status: ${successfulInterception.response.statusCode}`);
        } else {
          cy.log('No API request intercepted, proceeding with page navigation check');
        }
      })
      .catch(() => {
        // If no API request is intercepted, that's okay - just continue
        cy.log('No API request intercepted, continuing with page navigation check');
      });

    // Wait for navigation to My Agencies page with better error handling
    cy.url({ timeout: 30000 }).then((currentUrl) => {
      cy.log(`Current URL after login: ${currentUrl}`);
      
      if (currentUrl.includes('/my-agencies')) {
        cy.log('Successfully redirected to My Agencies page');
      } else if (currentUrl.includes('/login')) {
        cy.log('Still on login page - checking for errors...');
        
        // Check for login errors
        cy.get('body').then(($body) => {
          const errorElements = $body.find('[class*="error"], [class*="Error"], [class*="alert"], [class*="danger"]');
          if (errorElements.length > 0) {
            cy.log('Login errors found:');
            errorElements.each((index, element) => {
              const $element = Cypress.$(element);
              const text = $element.text().trim();
              if (text && text.length > 0) {
                cy.log(`Error ${index}: ${text}`);
              }
            });
          }
        });
        
        // Try one more time
        cy.log('Attempting login again...');
        cy.get(loginButtonSelector).click();
        cy.url({ timeout: 30000 }).should('include', '/my-agencies');
      } else {
        cy.log(`Unexpected URL: ${currentUrl}`);
        cy.url({ timeout: 30000 }).should('include', '/my-agencies');
      }
    });

    // Wait for the page to load and verify by checking for agency cards
    cy.wait(2000); // Give the page time to load
    
    // Verify the page is loaded by checking for agency cards
    cy.get('div[class="flex items-center px-4 py-3 border border-base-20 rounded-xl"]', { timeout: 15000 })
      .should('have.length.at.least', 1);
  });
}
  
