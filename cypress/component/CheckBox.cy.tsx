import React from 'react'
import { Checkbox } from '@/components/ui/checkbox'

describe('<Checkbox />', () => {
    it('renders and mounts correctly', () => {
        cy.mount(<Checkbox />)
        cy.get('[data-slot="checkbox"]').should('exist').and('have.attr', 'role', 'checkbox')
    })

    it('has unchecked state by default', () => {
        cy.mount(<Checkbox />)
        cy.get('[data-slot="checkbox"]').should('have.attr', 'data-state', 'unchecked')
    })

    it('can be checked and unchecked via click', () => {
        const onCheckedChange = cy.stub().as('onChange')
        cy.mount(<Checkbox onCheckedChange={onCheckedChange} />)

        cy.get('[data-slot="checkbox"]').click()
        cy.get('[data-slot="checkbox"]').should('have.attr', 'data-state', 'checked')
        cy.get('@onChange').should('have.been.calledWith', true)

        cy.get('[data-slot="checkbox"]').click()
        cy.get('[data-slot="checkbox"]').should('have.attr', 'data-state', 'unchecked')
        cy.get('@onChange').should('have.been.calledWith', false)
    })

    it('renders indicator only when checked', () => {
        cy.mount(<Checkbox />)
        cy.get('[data-slot="checkbox-indicator"] svg').should('not.exist')

        cy.get('[data-slot="checkbox"]').click()
        cy.get('[data-slot="checkbox-indicator"] svg').should('exist').and('be.visible')
    })


    it('does not render indicator when unchecked', () => {
        cy.mount(<Checkbox />)

        cy.get('[data-slot="checkbox-indicator"]').should('not.exist')
    })



    it('responds to keyboard interaction (Space key)', () => {
        cy.mount(
            <div>
                <label htmlFor="cb">Label</label>
                <Checkbox id="cb" />
            </div>
        )

        cy.get('[data-slot="checkbox"]').focus().realPress('Space')
        cy.get('[data-slot="checkbox"]').should('have.attr', 'data-state', 'checked')

        cy.get('[data-slot="checkbox"]').realPress('Space')
        cy.get('[data-slot="checkbox"]').should('have.attr', 'data-state', 'unchecked')
    })

    it('respects the disabled state', () => {
        cy.mount(<Checkbox disabled />)
        cy.get('[data-slot="checkbox"]').should('be.disabled')
        cy.get('[data-slot="checkbox"]').click({ force: true }) // force since disabled
        cy.get('[data-slot="checkbox"]').should('have.attr', 'data-state', 'unchecked') // state should not change
    })

    it('supports controlled mode', () => {
        const Wrapper = () => {
            const [checked, setChecked] = React.useState(false)
            return <Checkbox checked={checked} onCheckedChange={setChecked as any} />
        }

        cy.mount(<Wrapper />)
        cy.get('[data-slot="checkbox"]').click()
        cy.get('[data-slot="checkbox"]').should('have.attr', 'data-state', 'checked')
    })

    it('accepts and applies custom className', () => {
        cy.mount(<Checkbox className="custom-class" />)
        cy.get('[data-slot="checkbox"]').should('have.class', 'custom-class')
    })

    it('supports aria-invalid state for accessibility', () => {
        cy.mount(<Checkbox aria-invalid />)
        cy.get('[data-slot="checkbox"]').should('have.attr', 'aria-invalid', 'true')
    })
})
