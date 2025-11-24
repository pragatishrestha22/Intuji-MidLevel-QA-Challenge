class loginPage {
    input(xpath, value) {
        cy.get(xpath, { timeout: 10000 }).clear().type(value).should('have.value', value); // Ensure the input is filled
    }

    button(selector, text) {
        cy.get(selector, { timeout: 10000 })  // Wait for the button to appear
            .should('exist')  // Ensure it exists
            .and('be.visible')  // Ensure it is visible
            .then(($btn) => {
                // Check for text inside button if it's available
                if ($btn.text().includes(text)) {
                    cy.wrap($btn).click();  // Click the button
                } else {
                    cy.log('Button text not found, clicking button without text match');
                    cy.wrap($btn).click();  // Fallback if text isn't found
                }
            });
    }
}

export default loginPage;
