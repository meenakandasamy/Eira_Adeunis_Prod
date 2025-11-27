// cypress/e2e/login.cy.ts

describe('Login Page', () => {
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

  beforeEach(() => {
    cy.visit(loginUrl)
  })

  const loginWithIntercept = (
    email: string,
    password: string,
    status: number = 200,
    response: any = userData.response,
  ) => {
    cy.intercept('POST', apiPath, {
      statusCode: status,
      body: response,
    }).as('loginRequest')

    cy.get('input#email').clear().type(email)
    cy.get('input#password').clear().type(password)
    cy.get('button#loginBtn').click()
    cy.wait('@loginRequest')
  }

  // Success case
  it('logs in successfully with valid credentials', () => {
    loginWithIntercept(userData.email, userData.password)
    cy.url().should('include', '/user/home')
    cy.window().then((win) => {
      expect(win.localStorage.getItem('userToken')).to.eq('mocked-jwt-token')
      expect(win.sessionStorage.getItem('userId')).to.eq(
        userData.response.userId.toString(),
      )
    })
  })

  // Logout case
  it('logs out and redirects to login page', () => {
    loginWithIntercept(userData.email, userData.password)
    cy.get('img#logoutTriggerBtn').click()
    cy.get('div[role="menu"] #logoutBtn').click()
    cy.url().should('include', '/login')
    cy.window().then((win) => {
      expect(win.localStorage.getItem('userToken')).to.be.null
    })
  })

  // Error cases
  it('shows error for invalid credentials (406)', () => {
    loginWithIntercept('wrong@example.com', 'WrongPassword', 406, {
      message: 'Invalid credentials',
    })
    cy.contains('Invalid credentials').should('be.visible')
  })

  it('shows error when user not found (404)', () => {
    loginWithIntercept('ghost@example.com', 'SomePass123!', 404, {
      message: 'User not found',
    })
    cy.contains('User not found').should('be.visible')
  })

  it('shows error for too many login attempts (403)', () => {
    loginWithIntercept(userData.email, userData.password, 403, {
      message: 'Too many login attempts',
    })
    cy.contains('Too many login attempts').should('be.visible')
  })

  it('shows generic error for server crash (500)', () => {
    loginWithIntercept(userData.email, userData.password, 500, {
      message: 'Something went wrong',
    })
    cy.contains('Something went wrong').should('be.visible')
  })

  it('shows fallback error if API returns unexpected format', () => {
    loginWithIntercept(userData.email, userData.password, 400, {})
    cy.contains('Login failed').should('be.visible')
  })

  // Form validation
  it('does not allow login with empty fields', () => {
    cy.get('button#loginBtn').click()
    cy.get('input#email:invalid').should('exist')
    cy.get('input#password:invalid').should('exist')
  })

  it('validates email format before submission', () => {
    cy.get('input#email').type('invalid-email')
    cy.get('input#password').type('ValidPass123')
    cy.get('button#loginBtn').click()
    cy.get('input#email:invalid').should('exist')
  })

  // UI/UX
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

  // Persistence
  it('preserves login state after page refresh', () => {
    loginWithIntercept(userData.email, userData.password)
    cy.reload()
    cy.url().should('include', '/user/home')
    cy.window().then((win) => {
      expect(win.localStorage.getItem('userToken')).to.eq('mocked-jwt-token')
    })
  })

  // Security
  it('sends encrypted password instead of plain text', () => {
    cy.intercept('POST', apiPath, (req) => {
      expect(req.body.password).to.not.eq(userData.password)
      expect(req.body.password).to.match(
        /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/,
      )
      req.reply({ statusCode: 200, body: { accesstoken: 'mocked-jwt-token' } })
    }).as('secureLogin')

    cy.get('input#email').type(userData.email)
    cy.get('input#password').type(userData.password)
    cy.get('button#loginBtn').click()
    cy.wait('@secureLogin')
  })

  it('does not store raw password in localStorage or sessionStorage', () => {
    loginWithIntercept(userData.email, userData.password)
    cy.window().then((win) => {
      const allStorage = {
        ...win.localStorage,
        ...win.sessionStorage,
      }
      Object.values(allStorage).forEach((value) => {
        expect(value).to.not.contain(userData.password)
      })
    })
  })
})
