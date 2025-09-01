describe('Login Page', () => {
  // Variables used in multiple tests
  const loginUrl = Cypress.env('baseUrl') + '/login'
  const apiPath = Cypress.env('apiPath') + '/login'
  const userData = {
    email: 'testuser@example.com',
    password: 'TestPassword123',
    response: {
      accesstoken: 'mocked-jwt-token',
      emailId: 'testuser@example.com',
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
  }

  // Set up before each test
  beforeEach(() => {
    cy.visit(loginUrl)
  })

  // Helper function for logging in
  const loginWithIntercept = (
    email: string,
    password: string,
    status = 200,
    response = userData.response,
  ) => {
    cy.intercept('POST', apiPath, {
      statusCode: status,
      body: response,
    }).as('loginRequest')

    cy.get('input#email').type(email)
    cy.get('input#password').type(password)
    cy.get('button#loginBtn').click()
    cy.wait('@loginRequest')
  }

  it('logs in successfully with valid credentials', () => {
    loginWithIntercept(userData.email, userData.password)

    cy.url().should('include', '/user/home')

    cy.window().then((win) => {
      expect(win.localStorage.getItem('userToken')).to.eq('mocked-jwt-token')
      expect(win.sessionStorage.getItem('emailId')).to.eq(userData.email)
      expect(win.sessionStorage.getItem('userName')).to.eq(
        userData.response.userName,
      )
      expect(win.sessionStorage.getItem('customerId')).to.eq(
        userData.response.customerId.toString(),
      )
    })
  })

  it('logs out and redirects to login page', () => {
    // Reuse login logic
    loginWithIntercept(userData.email, userData.password)

    cy.url().should('include', '/user/home')
    cy.get('img#logoutTriggerBtn').click()
    cy.get('div[role="menu"] #logoutBtn').click()

    cy.url().should('include', '/login')
    cy.window().then((win) => {
      expect(win.localStorage.getItem('userToken')).to.be.null
    })
  })

  it('shows error on invalid login attempt', () => {
    cy.intercept('POST', apiPath, {
      statusCode: 406,
      body: {
        message: {
          accesstoken: null,
          login_Attempt: 1,
        },
      },
    }).as('failedLogin')

    cy.get('input#email').type('wronguser@example.com')
    cy.get('input#password').type('WrongPassword!')
    cy.get('button#loginBtn').click()
    cy.wait('@failedLogin')

    cy.contains('Invalid credentials').should('be.visible')
  })

  it('does not allow login with empty fields', () => {
    cy.get('button#loginBtn').click()
    cy.get('input#email:invalid').should('exist')
    cy.get('input#password:invalid').should('exist')
  })

  it('shows error for invalid email format', () => {
    cy.get('input#email').type('invalid-email')
    cy.get('input#password').type('ValidPass123')
    cy.get('button#loginBtn').click()
    cy.get('input#email:invalid').should('exist')
  })

  it('disables login button and shows loader while logging in', () => {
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

    cy.get('input#email').type(userData.email)
    cy.get('input#password').type(userData.password)
    cy.get('button#loginBtn').click()

    cy.get('button#loginBtn')
      .should('be.disabled')
      .and('contain', 'Logging in...')
    cy.wait('@delayedLogin')
  })

  it('navigates to signup page when Sign Up clicked', () => {
    cy.get('button#signUpBtn').click()
    cy.url().should('include', '/signup')
  })

  it('navigates to forgot password page when clicked', () => {
    cy.get('button#forgotPasswordBtn').click()
    cy.url().should('include', '/forgotPassword')
  })

  it('masks password field input', () => {
    cy.get('input#password').should('have.attr', 'type', 'password')
  })

  it('submits form on Enter key press', () => {
    cy.intercept('POST', apiPath, {
      statusCode: 200,
      body: { accesstoken: 'mocked-jwt-token' },
    }).as('loginEnter')

    cy.get('input#email').type(userData.email)
    cy.get('input#password').type(`${userData.password}{enter}`)
    cy.wait('@loginEnter')

    cy.url().should('include', '/user/home')
  })
})
