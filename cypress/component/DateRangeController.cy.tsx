import { addDays } from 'date-fns'
import { RANGE_TYPE } from '@/components/analytics/AnalyticsConstants'
import { DateRangeController } from '@/components/common/DateRangerController'

const format = (date: Date) =>
    date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).toUpperCase()

describe('DateRangeController Component', () => {
    const today = new Date()
    const lastWeek = addDays(today, -6)
    const fourteenDaysAgo = addDays(today, -13)

    let onChange: Cypress.Agent<sinon.SinonSpy>
    let onRangeTypeChange: Cypress.Agent<sinon.SinonSpy>

    beforeEach(() => {
        onChange = cy.stub().as('onChange')
        onRangeTypeChange = cy.stub().as('onRangeTypeChange')
    })

    it('renders correctly', () => {
        cy.mount(
            <DateRangeController
                value={{ from: lastWeek, to: today }}
                range={RANGE_TYPE.LAST_7_DAYS}
                onChange={onChange}
                onRangeTypeChange={onRangeTypeChange}
            />
        )

        cy.contains(`${format(lastWeek)} - ${format(today)}`).should('exist')
    })

    it('changes range with Prev button', () => {
        cy.mount(
            <DateRangeController
                value={{ from: lastWeek, to: today }}
                range={RANGE_TYPE.LAST_7_DAYS}
                onChange={onChange}
                onRangeTypeChange={onRangeTypeChange}
            />
        )

        cy.get('[aria-label="Previous"]').click()
        cy.get('@onChange').should('have.been.calledOnce')
    })

    it('changes range with Next button', () => {
        cy.mount(
            <DateRangeController
                value={{ from: fourteenDaysAgo, to: lastWeek }}
                range={RANGE_TYPE.LAST_7_DAYS}
                onChange={onChange}
                onRangeTypeChange={onRangeTypeChange}
            />
        )

        cy.get('[aria-label="Next"]').click()
        cy.get('@onChange').should('have.been.calledOnce')
    })

    it('opens settings popover and changes range type', () => {
        cy.mount(
            <DateRangeController
                value={{ from: lastWeek, to: today }}
                range={RANGE_TYPE.LAST_7_DAYS}
                onChange={onChange}
                onRangeTypeChange={onRangeTypeChange}
            />
        )

        cy.get('[aria-label="Select Range Type"]').click()
        cy.contains('This Week').click()
        cy.get('@onRangeTypeChange').should('have.been.calledWith', RANGE_TYPE.WEEKLY)
    })

    it('opens calendar and selects custom range', () => {
        cy.mount(
            <DateRangeController
                value={{ from: lastWeek, to: today }}
                range={RANGE_TYPE.LAST_7_DAYS}
                onChange={onChange}
                onRangeTypeChange={onRangeTypeChange}
            />
        )

        cy.get('[aria-label="Pick Custom Date"]').click()
        cy.get('.rdp-day').eq(5).click()
        cy.get('.rdp-day').eq(10).click()

        cy.get('@onChange').should('have.been.called')
        cy.get('@onRangeTypeChange').should('have.been.calledWith', RANGE_TYPE.CUSTOM)
    })

    it('disables interaction when disabled is true', () => {
        cy.mount(
            <DateRangeController
                value={{ from: lastWeek, to: today }}
                range={RANGE_TYPE.LAST_7_DAYS}
                onChange={onChange}
                onRangeTypeChange={onRangeTypeChange}
                disabled={true}
            />
        )

        cy.get('[aria-label="Previous"]').should('be.disabled')
        cy.get('[aria-label="Next"]').should('be.disabled')
        cy.get('[aria-label="Select Range Type"]').should('be.disabled')
        cy.get('[aria-label="Pick Custom Date"]').should('be.disabled')
    })

    it('disables specific controls when ItemsDisabled is set', () => {
        cy.mount(
            <DateRangeController
                value={{ from: lastWeek, to: today }}
                range={RANGE_TYPE.LAST_7_DAYS}
                onChange={onChange}
                onRangeTypeChange={onRangeTypeChange}
                ItemsDisabled={{
                    disableNext: true,
                    disablePrevious: true,
                    disablePreset: true,
                    disableCustom: true,
                }}
            />
        )

        cy.get('[aria-label="Previous"]').should('be.disabled')
        cy.get('[aria-label="Next"]').should('be.disabled')
        cy.get('[aria-label="Select Range Type"]').should('be.disabled')
        cy.get('[aria-label="Pick Custom Date"]').should('be.disabled')
    })
})
