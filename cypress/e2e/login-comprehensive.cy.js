import { 
  login,
  navigateToDashboard,
  getAgencyCount
} from '../pageObject/loginObj';

describe('Complete Login and Dashboard Navigation Flow', () => {
  beforeEach(() => {
    // Handle uncaught exceptions from the application
    Cypress.on('uncaught:exception', (err, runnable) => {
      // Returning false here prevents Cypress from failing the test
      // on uncaught exceptions from the application
      cy.log('Caught uncaught exception:', err.message);
      return false;
    });
    
    cy.visit('https://automationexercise.com/login');
  });

  it('should perform complete workflow validation', () => {
    cy.log('=== Complete Login and Dashboard Navigation Workflow ===');
    
    // Set up intercepts for API calls to handle potential errors
    cy.intercept('**/api/**', (req) => {
      req.on('response', (res) => {
        if (res.statusCode >= 500) {
          cy.log(`API Error: ${req.method} ${req.url} returned ${res.statusCode}`);
        }
      });
    });
    
    // Step 1: Login
    cy.log('Step 1: Performing login...');
    login("valid");
    
    // Step 2: Verify My Agencies page
    cy.log('Step 2: Verifying My Agencies page...');
    cy.url().should('include', '/my-agencies');
    cy.get('div[class="flex items-center px-4 py-3 border border-base-20 rounded-xl"]', { timeout: 15000 })
      .should('have.length.at.least', 1);
    
    // Step 3: Get agency information and continue with workflow
    cy.log('Step 3: Getting agency information...');
    
    // Get agency count and store it for later use
    let agencyCount = 0;
    getAgencyCount().then((count) => {
      agencyCount = count;
      cy.log(`Found ${count} agencies`);
    });
    
    // Continue with the workflow after getting agency count
    cy.then(() => {
      if (agencyCount > 0) {
        // Step 4: Navigate to dashboard
        cy.log('Step 4: Navigating to dashboard...');
        navigateToDashboard();
        
        // Step 5: Final validation
        cy.log('Step 5: Final validation...');
        cy.url().should('include', '/dashboard');
        cy.url().should('not.include', '/login');
        cy.url().should('not.include', '/my-agencies');
        
        // Step 6: Verify dashboard elements
        cy.log('Step 6: Verifying dashboard elements...');
        cy.get('body').should('be.visible');
        
        // Step 7: Click on Tour dropdown in navbar
        cy.log('Step 7: Clicking on Tour dropdown in navbar...');
        
        // Wait for the page to be fully loaded before interacting
        cy.wait(1000);
        
        // Click Tour dropdown using the exact HTML structure
        cy.log('Attempting to click Tour dropdown...');
        
        // Based on the HTML structure, click the Tour dropdown
        cy.get('a[href="#"]').contains('Tour').click();
        cy.log('✓ Tour dropdown clicked successfully');
        
        // Step 8: Select "All Tours" option from dropdown
        cy.log('Step 8: Selecting "All Tours" option from dropdown...');
        cy.wait(1000); // Wait for dropdown to open and stabilize
        
        // Based on the HTML structure, click "All Tours" option
        cy.get('a[href="/tour-listing"]').contains('All Tours').click();
        cy.log('✓ "All Tours" option clicked successfully');
        
        // Step 9: Verify navigation to tour listing page
        cy.log('Step 9: Verifying navigation to tour listing page...');
        
        // Wait for navigation to complete
        cy.wait(1500);
        
        // Check if we successfully navigated to tour listing page
        cy.url({ timeout: 20000 }).should('include', '/tour-listing');
        cy.log('✓ Successfully navigated to tour listing page');
        
        // Additional verification for tour listing page
        cy.get('body').should('be.visible');
        cy.log('✓ Tour listing page loaded successfully');
        
        // Step 10: Click "Add New Tour" button
        cy.log('Step 10: Clicking "Add New Tour" button...');
        
        // Wait for the page to fully load
        cy.wait(1000);
        
        // Click the "Add New Tour" button using the exact HTML structure
        cy.get('button[type="button"]').contains('Add New Tour').click();
        cy.log('✓ "Add New Tour" button clicked successfully');
        
        // Step 11: Select tour type and continue
        cy.log('Step 11: Selecting tour type and continuing...');
        
        // Wait for the tour type selection page to load
        cy.wait(1500);
        
        // Randomly select between "Activity/Single-Day" and "Multiday Tour"
        const tourTypes = ['single', 'multiday'];
        const selectedType = tourTypes[Math.floor(Math.random() * tourTypes.length)];
        const tourTypeName = selectedType === 'single' ? 'Activity/Single-Day' : 'Multiday Tour';
        
        cy.log(`Randomly selected tour type: "${tourTypeName}"`);
        
        // Try to find and click the visible element that represents the radio button
        cy.get('body').then(($body) => {
          // Debug: Log all available radio inputs and labels
          cy.log('Available radio inputs:', $body.find('input[type="radio"]').length);
          cy.log('Available labels:', $body.find('label').length);
          
          if (selectedType === 'single') {
            // Look for elements that might represent the single-day radio button selection
            const radioLabels = $body.find('label[for="tour_type_single"]');
            const radioContainers = $body.find('[class*="radio"], [class*="tour-type"], [class*="single"]');
            const singleDayText = $body.find(':contains("Activity"), :contains("Single"), :contains("single-day")');
            
            cy.log(`Single-day elements found: labels=${radioLabels.length}, containers=${radioContainers.length}, text=${singleDayText.length}`);
            
            if (radioLabels.length > 0) {
              cy.log('Found single-day radio label, clicking it...');
              cy.get('label[for="tour_type_single"]').click();
            } else if (radioContainers.length > 0) {
              cy.log('Found single-day radio container, clicking it...');
              cy.get('[class*="radio"], [class*="tour-type"], [class*="single"]').first().click();
            } else if (singleDayText.length > 0) {
              cy.log('Found single-day text element, clicking it...');
              cy.get(':contains("Activity"), :contains("Single"), :contains("single-day")').first().click();
            } else {
              // Fallback: try multiple approaches for single-day selection
              cy.log('Trying fallback approaches for single-day selection...');
              
              // Try by value attribute
              cy.get('input[type="radio"][value="single"], input[type="radio"][value="single-day"], input[type="radio"][value="activity"]').then(($inputs) => {
                if ($inputs.length > 0) {
                  cy.log('Found single-day radio by value, checking it...');
                  cy.get('input[type="radio"][value="single"], input[type="radio"][value="single-day"], input[type="radio"][value="activity"]').first().check({ force: true });
                } else {
                  // Final fallback: force check the hidden radio button
                  cy.log('No elements found, forcing check on hidden single-day radio button...');
                  cy.get('input[id="tour_type_single"]').check({ force: true });
                }
              });
            }
          } else {
            // Look for elements that might represent the multiday radio button selection
            const radioLabels = $body.find('label[for="tour_type_multiple"]');
            const radioContainers = $body.find('[class*="radio"], [class*="tour-type"], [class*="multiday"], [class*="multiple"]');
            const multidayText = $body.find(':contains("Multiday"), :contains("multiday"), :contains("Multi-day"), :contains("Multiple")');
            
            cy.log(`Multiday elements found: labels=${radioLabels.length}, containers=${radioContainers.length}, text=${multidayText.length}`);
            
            if (radioLabels.length > 0) {
              cy.log('Found multiday radio label, clicking it...');
              cy.get('label[for="tour_type_multiple"]').click();
            } else if (radioContainers.length > 0) {
              cy.log('Found multiday radio container, clicking it...');
              cy.get('[class*="radio"], [class*="tour-type"], [class*="multiday"], [class*="multiple"]').first().click();
            } else if (multidayText.length > 0) {
              cy.log('Found multiday text element, clicking it...');
              cy.get(':contains("Multiday"), :contains("multiday"), :contains("Multi-day"), :contains("Multiple")').first().click();
            } else {
              // Fallback: try multiple approaches for multiday selection
              cy.log('Trying fallback approaches for multiday selection...');
              
              // Try by value attribute - including the correct "multi day" value
              cy.get('input[type="radio"][value="multi day"], input[type="radio"][value="multiday"], input[type="radio"][value="multi-day"], input[type="radio"][value="tour"]').then(($inputs) => {
                if ($inputs.length > 0) {
                  cy.log('Found multiday radio by value, checking it...');
                  cy.get('input[type="radio"][value="multi day"], input[type="radio"][value="multiday"], input[type="radio"][value="multi-day"], input[type="radio"][value="tour"]').first().check({ force: true });
                } else {
                  // Final fallback: force check the hidden radio button with correct ID
                  cy.log('No elements found, forcing check on hidden multiday radio button...');
                  cy.get('input[id="tour_type_multiple"]').check({ force: true });
                }
              });
            }
          }
        });
        
        cy.log(`✓ "${tourTypeName}" tour type selected`);
        
        // Click the "Continue" button
        cy.log('Clicking "Continue" button...');
        cy.get('button[type="button"]').contains('Continue').click();
        cy.log('✓ "Continue" button clicked successfully');
        
        cy.log('✓ Complete workflow validation successful');
      } else {
        cy.log('No agencies available for testing');
      }
    });
  });
}); 