import { Input } from "@/components/ui/input"


describe('<Input />', () => {
    it('mounts and renders an input element', () => {
        cy.mount(<Input />)
        cy.get('[data-slot="input"]').should('exist')
    })

    it('renders with default type as "text"', () => {
        cy.mount(<Input />)
        cy.get('[data-slot="input"]').should('have.attr', 'type', 'text')
    })

    it('renders with custom type', () => {
        cy.mount(<Input type="email" />)
        cy.get('[data-slot="input"]').should('have.attr', 'type', 'email')
    })

    it('accepts and displays placeholder text', () => {
        cy.mount(<Input placeholder="Enter your name" />)
        cy.get('[data-slot="input"]').should('have.attr', 'placeholder', 'Enter your name')
    })

    it('accepts value and displays it', () => {
        cy.mount(<Input value="Test Value" onChange={() => { }} />)
        cy.get('[data-slot="input"]').should('have.value', 'Test Value')
    })

    it('calls onChange when typing', () => {
        const handleChange = cy.stub().as('onChange')
        cy.mount(<Input onChange={handleChange} />)
        cy.get('[data-slot="input"]').type('hello')
        cy.get('@onChange').should('have.callCount', 5)
    })

    it('calls onFocus and onBlur handlers', () => {
        const onFocus = cy.stub().as('onFocus')
        const onBlur = cy.stub().as('onBlur')
        cy.mount(<Input onFocus={onFocus} onBlur={onBlur} />)
        cy.get('[data-slot="input"]').focus().blur()
        cy.get('@onFocus').should('have.been.calledOnce')
        cy.get('@onBlur').should('have.been.calledOnce')
    })

    it('can be disabled', () => {
        cy.mount(<Input disabled />)
        cy.get('[data-slot="input"]').should('be.disabled')
    })

    it('can be read-only', () => {
        cy.mount(<Input readOnly />)
        cy.get('[data-slot="input"]').should('have.attr', 'readOnly')
    })

    it('respects maxLength', () => {
        cy.mount(<Input maxLength={5} />)
        cy.get('[data-slot="input"]').type('exceeding')
        cy.get('[data-slot="input"]').should('have.value', 'excee') // Only 5 chars
    })

    it('applies aria-invalid when invalid', () => {
        cy.mount(<Input aria-invalid="true" />)
        cy.get('[data-slot="input"]').should('have.attr', 'aria-invalid', 'true')
    })

    it('applies required attribute', () => {
        cy.mount(<Input required />)
        cy.get('[data-slot="input"]').should('have.attr', 'required')
    })

    it('applies custom className', () => {
        cy.mount(<Input className="custom-class" />)
        cy.get('[data-slot="input"]').should('have.class', 'custom-class')
    })

    it('renders inside a form and submits properly', () => {
        const handleSubmit = cy.stub().as('handleSubmit')

        cy.mount(
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    handleSubmit()
                }}
            >
                <Input name="email" data-slot="input" />
                <button type="submit">Submit</button>
            </form>
        )

        cy.get('[data-slot="input"]').type('test@example.com')
        cy.get('button[type="submit"]').click()
        cy.get('@handleSubmit').should('have.been.calledOnce')
    })


    it('can work as an uncontrolled input', () => {
        cy.mount(<Input defaultValue="Uncontrolled" />)
        cy.get('[data-slot="input"]').should('have.value', 'Uncontrolled')
    })

    it('does not throw when rendered with null/undefined props', () => {
        cy.mount(<Input value={undefined} onChange={() => { }} />)
        cy.get('[data-slot="input"]').should('exist')
    })

    it('accepts keyboard input', () => {
        cy.mount(<Input />)
        cy.get('[data-slot="input"]').type('{backspace}abc123')
        cy.get('[data-slot="input"]').should('have.value', 'abc123')
    })

    it('focuses input on tab key', () => {
        cy.mount(
            <div>
                <button>First Button</button>
                <Input data-slot="input" />
            </div>
        )

        cy.get('button').first().focus()
        cy.focused().should('contain.text', 'First Button')

        cy.realPress('Tab')

        cy.focused().should('have.attr', 'data-slot', 'input')
    })

})
