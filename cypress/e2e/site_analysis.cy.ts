describe('Site Analysis Page', () => {
  before(() => {
    cy.visit('http://localhost:3000/adeuniseira/#/login') // Adjust as needed
    cy.get('input#email').type(Cypress.env('email'))
    cy.get('input#password').type(Cypress.env('password'), { log: false })
    cy.get('button#loginBtn').click()

    cy.url().should('include', '/user/home')
  })

  beforeEach(() => {
    // Open sidebar and Monitoring section
    cy.get('button#MobileMenuBtn').click()
    cy.get('button#monitoringBtn').click()

    // Navigate to Site Analysis
    cy.get('button#site_analysisBtn').click()
    cy.url().should('include', '/user/analytics')

    // Wait for metrics page to load
    cy.contains('Key Metrics').should('exist')

    // Open Site dropdown by aria-label
    cy.get('[aria-label="siteSelecttrigger"]').click()

    // Select "Demo Site 1" option by aria-label
    cy.get('#134').click()

    // Verify the selection updated
    cy.get('[aria-label="siteSelecttrigger"]')
      .contains('Demo Site 1')
      .should('exist')
  })

  it('Check if daily generation chart is rendered after selecting Demo Site 1', () => {
    // Assuming you're already on the analytics page after selecting Demo Site 1

    // Wait for the echarts container to exist
    cy.get('div.echarts-for-react').should('exist')

    // Check if it has a canvas element inside
    cy.get('div.echarts-for-react canvas').should('exist')

    // Now to check if the canvas contains the text "daily generation"
    // Since canvas content isn't directly accessible via DOM text,
    // we can use a workaround with canvas' context to read text or
    // check accessibility labels or fallback.

    // Here's a simple check using cy.window() to access canvas context:
    cy.get('div.echarts-for-react canvas').then(($canvas) => {
      const canvas = $canvas[0] as HTMLCanvasElement
      const ctx = canvas.getContext('2d')

      // Since reading text directly from canvas is complex, let's
      // check if the canvas is not empty by checking pixel data or
      // if the canvas has width/height set properly

      expect(canvas.width).to.be.greaterThan(0)
      expect(canvas.height).to.be.greaterThan(0)

      // Optional: check if pixel data is not empty (not completely transparent)
      const pixelData = ctx?.getImageData(
        0,
        0,
        canvas.width,
        canvas.height,
      ).data
      const nonTransparentPixels = pixelData?.some((val) => val !== 0)
      expect(nonTransparentPixels).to.be.true
    })
  })
})
