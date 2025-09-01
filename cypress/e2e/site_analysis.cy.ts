describe('Site Analysis Page', () => {
  // helper functions
  /**
   * Selects a metric from the select dropdown component.
   * @param {string} metricId - The id attribute of the metric to select.
   * @param {string} metricName - The display name of the metric to select.
   */
  const selectMetric = (metricId: string, metricName: string) => {
    cy.get('[aria-label="metricSelecttrigger"]').click()
    cy.get(`#${metricId}`).click()
    cy.get('[aria-label="metricSelecttrigger"]')
      .contains(metricName)
      .should('exist')
  }

  /**
   * Validates that the chart has been rendered properly.
   * This function checks that the chart container and canvas exist,
   * and that the canvas has a width and height greater than 0.
   * It then checks that the canvas contains at least one non-transparent pixel.
   */
  const validateChartRendered = () => {
    cy.get('div.echarts-for-react').should('exist')
    cy.get('div.echarts-for-react canvas')
      .should('exist')
      .then(($canvas) => {
        const canvas = $canvas[0] as HTMLCanvasElement
        const ctx = canvas.getContext('2d')

        expect(canvas.width).to.be.greaterThan(0)
        expect(canvas.height).to.be.greaterThan(0)

        const pixelData = ctx?.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        ).data
        const nonTransparentPixels = pixelData?.some((val) => val !== 0)
        expect(nonTransparentPixels).to.be.true
      })
  }

  beforeEach(() => {
    // create session to reduce login time and increase test speed
    cy.session('userLogin', () => {
      cy.visit('http://localhost:3000/adeuniseira/#/login')
      cy.get('input#email').type(Cypress.env('email'))
      cy.get('input#password').type(Cypress.env('password'), { log: false })
      cy.get('button#loginBtn').click()
      cy.url().should('include', '/user/home')
    })

    // navigation after login and session setup (session will be restored after each test instead logging in again)
    cy.visit('http://localhost:3000/adeuniseira/#/user/analytics')

    // check for page content
    cy.contains('Key Metrics').should('exist')
    cy.contains('Analysis').should('exist')

    // select Demo Site 1
    cy.get('[aria-label="siteSelecttrigger"]').click()
    cy.get('#134').click()

    // check that Demo Site 1 is selected
    cy.get('[aria-label="siteSelecttrigger"]')
      .contains('Demo Site 1')
      .should('exist')
  })

  it('renders daily generation chart for Demo Site 1', () => {
    // validate chart rendered
    validateChartRendered()
  })

  it('changes chart type to Specific Yield and validates rendering', () => {
    // select Specific Yield
    selectMetric('specific_yield', 'Specific Yield')

    // validate chart rendered
    validateChartRendered()
  })

  it('changes to Active Power, unselects equipment, and validates chart again', () => {
    // select Active Power
    selectMetric('active_power', 'Active Power')

    // validate chart rendered
    validateChartRendered()

    // Uncheck equipment
    cy.get('[name="INV 01"]').click()
    cy.get('[name="INV 02"]').click()
    cy.get('#applyBtn').click()

    // validate chart rendered again
    validateChartRendered()
  })
})
