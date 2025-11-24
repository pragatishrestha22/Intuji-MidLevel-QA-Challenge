import { 
  login,
 
} from '../pageObject/loginObj';

describe('User Account & Authentication', () => {
  beforeEach(() => {
    cy.visit('https://automationexercise.com/login');
  });

 

  it('should verify agency exists before navigating', () => {
    login("valid");
    
    // Then check if specific agency exists and navigate
    agencyExists("Explore").then((exists) => {
      if (exists) {
        cy.log('Explore agency found, navigating to its dashboard');
        navigateToSpecificAgencyDashboard("Explore");
      } else {
        cy.log('Explore agency not found, navigating to first available agency');
        navigateToDashboardByIndex(0);
      }
    });
  });

  it('should list all agencies and navigate to first one', () => {
    // First login to get to My Agencies page
    login("valid");
    
    // Then get all agencies and navigate to first
    getAvailableAgencies().then((agencies) => {
      cy.log(`Available agencies: ${agencies.join(', ')}`);
      navigateToDashboardByIndex(0);
    });
  });
});
