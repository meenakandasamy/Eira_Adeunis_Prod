import { IToggleGroup } from '@/components/common/IToggleGroup'

describe('<IToggleGroup />', () => {
    const items = [
        { value: 'grid', label: 'Grid', tooltip: 'Grid view' },
        { value: 'list', label: 'List', tooltip: 'List view' },
        { value: 'map', label: 'Map', tooltip: 'Map view', disabled: true },
        { value: 'hidden', label: 'Hidden', hidden: true },
    ]

    it('renders only visible toggle items', () => {
        cy.mount(<IToggleGroup value="grid" items={items} onChange={() => { }} />)
        cy.contains('Grid').should('exist')
        cy.contains('List').should('exist')
        cy.contains('Map').should('exist')
        cy.contains('Hidden').should('not.exist')
    })

    it('calls onChange when a toggle item is clicked', () => {
        const onChange = cy.stub().as('onChange')
        cy.mount(<IToggleGroup value="grid" items={items} onChange={onChange} />)

        cy.contains('List').click()
        cy.get('@onChange').should('have.been.calledWith', 'list')
    })

    it('applies active class to the selected value', () => {
        cy.mount(<IToggleGroup value="list" items={items} onChange={() => { }} />)
        cy.contains('List')
            .should('have.class', 'bg-blue-100')
            .and('have.class', 'text-blue-600')
    })

    it('does not call onChange for disabled item', () => {
        const onChange = cy.stub().as('onChange')
        cy.mount(<IToggleGroup value="grid" items={items} onChange={onChange} />)

        cy.contains('Map')
            .should('be.disabled')

        cy.get('@onChange').should('not.have.been.called')
    })


    it('respects group disabled state', () => {
        const onChange = cy.stub()
        cy.mount(<IToggleGroup value="grid" items={items} onChange={onChange} disabled />)

        cy.get('button').each(($btn) => {
            cy.wrap($btn).should('be.disabled')
        })
    })

    it('shows tooltip content when hovering', () => {
        cy.mount(<IToggleGroup value="grid" items={items} onChange={() => { }} />)

        cy.contains('List').realHover()

        // Wait for tooltip to appear
        cy.contains('List view').should('exist')
    })
})
