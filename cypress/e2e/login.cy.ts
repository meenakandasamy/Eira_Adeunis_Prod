describe('Login Page', () => {
  const loginUrl = Cypress.env('baseUrl') + '/login'
  const apiPath = Cypress.env('apiPath') + '/login'

  beforeEach(() => {
    cy.visit(loginUrl)
  })

  it('should login successfully with valid credentials', () => {
    const email = 'testuser@example.com'
    const password = 'TestPassword123'

    cy.intercept('POST', apiPath, (req) => {
      expect(req.body).to.have.property('email', email)
      expect(req.body).to.have.property('password') // Encrypted password

      req.reply({
        statusCode: 200,
        body: {
          accesstoken: 'mocked-jwt-token',
          emailId: email,
          customerName: 'Test Customer',
          userTypeId: 1,
          userName: 'Test User',
          companyName: 'Test Company',
          roleId: 2,
          customerId: 123,
          userId: 456,
          subscriptionId: 789,
          userTypeName: 'Admin',
          subscriptionName: 'Pro Plan',
          first_Login: false,
          companyId: 987,
        },
      })
    }).as('loginRequest')

    cy.get('input#email').type(email)
    cy.get('input#password').type(password)
    cy.get('button#loginBtn').click()

    cy.wait('@loginRequest')

    cy.url().should('include', '/user/home')

    cy.window().then((win) => {
      expect(win.localStorage.getItem('userToken')).to.eq('mocked-jwt-token')
      expect(win.sessionStorage.getItem('emailId')).to.eq(email)
      expect(win.sessionStorage.getItem('userName')).to.eq('Test User')
      expect(win.sessionStorage.getItem('customerId')).to.eq('123')
    })
  })

  it('should log out successfully and redirect to login page', () => {
    const email = 'testuser@example.com'
    const password = 'TestPassword123'

    // Intercept login request
    cy.intercept('POST', '**/EiraSaas-Services-adeunis/login', {
      statusCode: 200,
      body: {
        accesstoken: 'mocked-jwt-token',
        emailId: email,
        customerName: 'Test Customer',
        userTypeId: 1,
        userName: 'Test User',
        companyName: 'Test Company',
        roleId: 2,
        customerId: 123,
        userId: 456,
        subscriptionId: 789,
        userTypeName: 'Admin',
        subscriptionName: 'Pro Plan',
        first_Login: false,
        companyId: 987,
      },
    }).as('loginRequest')

    // Login first
    cy.visit('http://localhost:3000/adeuniseira/#/login')
    cy.get('input#email').type(email)
    cy.get('input#password').type(password)
    cy.get('button#loginBtn').click()
    cy.wait('@loginRequest')

    // Assert redirected to user home
    cy.url().should('include', '/user/home')

    // Click the avatar to open dropdown
    cy.get('img#logoutTriggerBtn').click()

    // Click Logout
    cy.get('div[role="menu"]').within(() => {
      cy.get('#logoutBtn').click()
    })

    // Assert redirected to login page
    cy.url().should('include', '/login')

    // Ensure token is removed
    cy.window().then((win) => {
      expect(win.localStorage.getItem('userToken')).to.be.null
    })
  })

  it('should show an error on invalid login', () => {
    cy.intercept('POST', apiPath, {
      statusCode: 406,
      body: {
        message: {
          roleName: null,
          dashboardFlag: null,
          accessType: null,
          ticketCount: null,
          alertCount: null,
          appFlag: null,
          approverId: null,
          customerName: null,
          customerLogopath: null,
          accesstoken: null,
          userMapDetails: null,
          poMapDetails: null,
          userName: null,
          subscriptionName: null,
          companyId: null,
          roleId: null,
          userId: null,
          emailId: null,
          subscriptionId: null,
          companyName: null,
          companyLogopath: null,
          userTypeId: null,
          isNewUser: null,
          userTypeName: null,
          customerId: null,
          first_Login: null,
          login_Attempt: 1,
        },
      },
    }).as('failedLogin')

    cy.get('input#email').type('wronguser@example.com')
    cy.get('input#password').type('WrongPassword!')
    cy.get('button#loginBtn').click()

    cy.wait('@failedLogin')

    // Replace with actual UI error if shown
    cy.contains('Invalid credentials').should('be.visible')
  })

  it('should not allow login with empty fields', () => {
    cy.get('button#loginBtn').click()

    cy.get('input#email:invalid').should('exist')
    cy.get('input#password:invalid').should('exist')
  })

  it('should show error for invalid email format', () => {
    cy.get('input#email').type('invalid-email')
    cy.get('input#password').type('ValidPass123')
    cy.get('button#loginBtn').click()

    cy.get('input#email:invalid').should('exist')
  })

  it('should disable login button and show loader text while logging in', () => {
    cy.intercept('POST', apiPath, (req) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(
            req.reply({
              statusCode: 200,
              body: { accesstoken: 'mocked-jwt-token' },
            }),
          )
        }, 2000)
      })
    }).as('delayedLogin')

    cy.get('input#email').type('testuser@example.com')
    cy.get('input#password').type('TestPassword123')
    cy.get('button#loginBtn').click()

    cy.get('button#loginBtn')
      .should('be.disabled')
      .and('contain', 'Logging in...')
    cy.wait('@delayedLogin')
  })

  it('should navigate to signup page on clicking sign up', () => {
    cy.get('button#signUpBtn').click()
    cy.url().should('include', '/signup')
  })

  it('should navigate to forgot password page on clicking forgot password', () => {
    cy.get('button#forgotPasswordBtn').click()
    cy.url().should('include', '/forgotPassword')
  })

  it('should have password field masked', () => {
    cy.get('input#password').should('have.attr', 'type', 'password')
  })

  it('should submit form on pressing Enter', () => {
    cy.intercept('POST', apiPath, {
      statusCode: 200,
      body: { accesstoken: 'mocked-jwt-token' },
    }).as('loginEnter')

    cy.get('input#email').type('testuser@example.com')
    cy.get('input#password').type('TestPassword123{enter}')
    cy.wait('@loginEnter')

    cy.url().should('include', '/user/home')
  })
})
