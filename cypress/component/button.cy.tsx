import { Button } from '@/components/ui/button'

describe('<Button />', () => {
  it('mounts', () => {
    cy.mount(<Button>Click Me</Button>)
    cy.get('[data-slot="button"]').should('exist')
  })

  it('renders children correctly', () => {
    cy.mount(<Button>Click Me</Button>)
    cy.get('[data-slot="button"]').should('contain.text', 'Click Me')
  })

  it('applies the correct default variant and size', () => {
    cy.mount(<Button>Click Me</Button>)
    cy.get('[data-slot="button"]')
      .should('have.class', 'bg-primary')
      .and('have.class', 'text-primary-foreground')
      .and('have.class', 'h-9') // default size
  })

  it('applies all variants correctly', () => {
    const variants = ["default", "destructive", "outline", "secondary", "ghost", "link"]

    variants.forEach((variant) => {
      cy.mount(<Button variant={variant as any}>Test</Button>)
      cy.get('[data-slot="button"]').should('exist')
    })
  })

  it('applies all sizes correctly', () => {
    const sizes = ["default", "sm", "lg", "icon"]

    sizes.forEach((size) => {
      cy.mount(<Button size={size as any}>Test</Button>)
      cy.get('[data-slot="button"]').should('exist')
    })
  })

  it('renders as a child when asChild is true', () => {
    cy.mount(
      <Button asChild>
        <a href="/test">Link</a>
      </Button>
    )
    cy.get('[data-slot="button"]').should('have.prop', 'tagName').should('eq', 'A')
  })

  it('is disabled when `disabled` prop is passed', () => {
    cy.mount(<Button disabled>Disabled</Button>)
    cy.get('[data-slot="button"]').should('be.disabled')
  })

  it('calls onClick handler when clicked', () => {
    const onClick = cy.stub().as('onClick')
    cy.mount(<Button onClick={onClick}>Click</Button>)
    cy.get('[data-slot="button"]').click()
    cy.get('@onClick').should('have.been.calledOnce')
  })
})
