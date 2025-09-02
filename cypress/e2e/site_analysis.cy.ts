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

  /**
   * Switches to the "Analysis" tab.
   */
  const switchToAnalysisTab = () => {
    cy.contains('button', 'Analysis').click({ force: true })
  }

  /**
   * Selects the equipment category and specific equipment items.
   * @param categoryName The equipment category to click (e.g. "Inverters")
   * @param equipmentIds Array of equipment item IDs to select (e.g. ['INV-01', 'INV-02'])
   */
  const selectEquipment = (
    categoryName: string,
    equipmentIds: Array<string>,
  ) => {
    cy.contains('button', categoryName).click()
    equipmentIds.forEach((id) => cy.get(`#${id}`).click())
  }

  /**
   * Selects a parameter category and one or more specific parameters.
   *
   * @param categoryId - The ID of the parameter category (e.g. "cat-0")
   * @param parameterIds - One or more parameter IDs to select
   *                       (e.g. 'Inverters|ActivePower (W)' or ['Inverters|ActivePower (W)', 'Inverters|Voltage (V)'])
   */
  const selectParameter = (
    categoryId: string,
    parameterIds: string | Array<string>,
  ) => {
    cy.get(`#${categoryId}`).click()

    const ids = Array.isArray(parameterIds) ? parameterIds : [parameterIds]

    ids.forEach((paramId) => {
      cy.get(`[id="${paramId}"]`).click() // Using attribute selector to safely handle special characters
    })
  }

  /**
   * Clicks the apply button in the accordion filter.
   */
  const applyFilter = () => {
    cy.get('#accrodianApplyBtn').click()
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

    validateChartRendered()
  })

  it('changes to analysis tab and renders chart by choosing inverter and parameter', () => {
    switchToAnalysisTab()
    selectEquipment('Inverters', ['INV-01', 'INV-02'])
    selectParameter('cat-0', 'Inverters|ActivePower (W)')
    applyFilter()

    validateChartRendered()
  })

  it('changes to analysis tab and renders chart by choosing meter and parameter', () => {
    switchToAnalysisTab()
    selectEquipment('Meters', ['DG-Meter-1', 'Grid-Meter-1'])
    selectParameter('cat-1', 'Meters|ActivePower (W)')
    applyFilter()

    validateChartRendered()
  })

  it('when moved to previous and next date chart should be rendered if it has data', () => {
    selectMetric('specific_yield', 'Specific Yield')
    validateChartRendered()

    cy.get('[aria-label="Previous"]').click().click()
    validateChartRendered()

    cy.get('[aria-label="Next"]').click()
    validateChartRendered()
  })

  it('When chosen a site with no data, chart should not be rendered', () => {
    cy.get('[aria-label="siteSelecttrigger"]').click()
    cy.get('#2').click()
    cy.get('[aria-label="siteSelecttrigger"]')
      .contains('Adeunis Site 2')
      .should('exist')

    cy.contains('No Data Available').should('exist')
  })
})
