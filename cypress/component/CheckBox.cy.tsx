import React from 'react'
import { ICheckbox } from '@/components/common/ICheckBox'


describe('<ICheckbox />', () => {
    it('renders and mounts correctly', () => {
        cy.mount(<ICheckbox />)
        cy.get('[data-slot="ICheckbox"]').should('exist').and('have.attr', 'role', 'ICheckbox')
    })

    it('has unchecked state by default', () => {
        cy.mount(<ICheckbox />)
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'data-state', 'unchecked')
    })

    it('can be checked and unchecked via click', () => {
        const onCheckedChange = cy.stub().as('onChange')
        cy.mount(<ICheckbox onCheckedChange={onCheckedChange} />)

        cy.get('[data-slot="ICheckbox"]').click()
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'data-state', 'checked')
        cy.get('@onChange').should('have.been.calledWith', true)

        cy.get('[data-slot="ICheckbox"]').click()
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'data-state', 'unchecked')
        cy.get('@onChange').should('have.been.calledWith', false)
    })

    it('renders indicator only when checked', () => {
        cy.mount(<ICheckbox />)
        cy.get('[data-slot="ICheckbox-indicator"] svg').should('not.exist')

        cy.get('[data-slot="ICheckbox"]').click()
        cy.get('[data-slot="ICheckbox-indicator"] svg').should('exist').and('be.visible')
    })


    it('does not render indicator when unchecked', () => {
        cy.mount(<ICheckbox />)

        cy.get('[data-slot="ICheckbox-indicator"]').should('not.exist')
    })



    it('responds to keyboard interaction (Space key)', () => {
        cy.mount(
            <div>
                <label htmlFor="cb">Label</label>
                <ICheckbox id="cb" />
            </div>
        )

        cy.get('[data-slot="ICheckbox"]').focus().realPress('Space')
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'data-state', 'checked')

        cy.get('[data-slot="ICheckbox"]').realPress('Space')
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'data-state', 'unchecked')
    })

    it('respects the disabled state', () => {
        cy.mount(<ICheckbox disabled />)
        cy.get('[data-slot="ICheckbox"]').should('be.disabled')
        cy.get('[data-slot="ICheckbox"]').click({ force: true }) // force since disabled
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'data-state', 'unchecked') // state should not change
    })

    it('supports controlled mode', () => {
        const Wrapper = () => {
            const [checked, setChecked] = React.useState(false)
            return <ICheckbox checked={checked} onCheckedChange={setChecked as any} />
        }

        cy.mount(<Wrapper />)
        cy.get('[data-slot="ICheckbox"]').click()
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'data-state', 'checked')
    })

    it('accepts and applies custom className', () => {
        cy.mount(<ICheckbox className="custom-class" />)
        cy.get('[data-slot="ICheckbox"]').should('have.class', 'custom-class')
    })

    it('supports aria-invalid state for accessibility', () => {
        cy.mount(<ICheckbox aria-invalid />)
        cy.get('[data-slot="ICheckbox"]').should('have.attr', 'aria-invalid', 'true')
    })
})
