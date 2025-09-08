import { ITooltip } from "@/components/common/IToolTip"

describe('<ITooltip />', () => {
    it('shows tooltip content on hover', () => {
        cy.mount(
            <ITooltip content="Tooltip Text">
                <button>Hover me</button>
            </ITooltip>
        )

        cy.contains('Hover me').realHover()
        cy.contains('Tooltip Text').should('exist')
    })

    it('does not render tooltip initially', () => {
        cy.mount(
            <ITooltip content="Hidden Tooltip">
                <button>Trigger</button>
            </ITooltip>
        )

        // Tooltip content should not be visible before hover
        cy.contains('Hidden Tooltip').should('not.exist')
    })

    it('works with ReactNode content', () => {
        cy.mount(
            <ITooltip
                content={
                    <div>
                        <strong>Bold</strong> Tooltip
                    </div>
                }
            >
                <button>Hover node</button>
            </ITooltip>
        )

        cy.contains('Hover node').realHover()

        cy.contains('Bold').should('exist')
        cy.contains('Tooltip').should('exist')
    })
})
