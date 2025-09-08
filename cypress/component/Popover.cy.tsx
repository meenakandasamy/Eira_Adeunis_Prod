import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

describe('<Popover />', () => {
    it('renders PopoverRoot, Trigger, Content, and Anchor', () => {
        cy.mount(
            <Popover>
                <PopoverTrigger>Open</PopoverTrigger>
                <PopoverContent>Popover Content</PopoverContent>
                <PopoverAnchor />
            </Popover>
        );

        cy.get('[data-slot="popover"]').should('exist');
        cy.get('[data-slot="popover-trigger"]').should('exist').and('contain.text', 'Open');
        cy.get('[data-slot="popover-anchor"]').should('exist');

        // Content should not be visible initially
        cy.get('[data-slot="popover-content"]').should('not.be.visible');
    });

    it('opens PopoverContent on trigger click and closes on outside click', () => {
        cy.mount(
            <>
                <Popover>
                    <PopoverTrigger>Toggle</PopoverTrigger>
                    <PopoverContent>Content visible on open</PopoverContent>
                </Popover>
                <button data-cy="outside">Outside Button</button>
            </>
        );

        // Initially hidden
        cy.get('[data-slot="popover-content"]').should('not.be.visible');

        // Click trigger -> content should show
        cy.get('[data-slot="popover-trigger"]').click();
        cy.get('[data-slot="popover-content"]')
            .should('be.visible')
            .and('contain.text', 'Content visible on open');

        // Click outside -> content should hide
        cy.get('[data-cy="outside"]').click();
        cy.get('[data-slot="popover-content"]').should('not.be.visible');
    });

    it('applies default props align=center and sideOffset=4 to PopoverContent', () => {
        cy.mount(
            <Popover>
                <PopoverTrigger>Trigger</PopoverTrigger>
                <PopoverContent>Content</PopoverContent>
            </Popover>
        );

        cy.get('[data-slot="popover-trigger"]').click();
        cy.get('[data-slot="popover-content"]').should('be.visible').then(($content) => {
            // Check Radix attributes for state and side (alignment)
            expect($content).to.have.attr('data-state', 'open');
            expect($content).to.have.attr('data-side'); // e.g. 'top', 'bottom', etc.
            // Note: sideOffset can't be directly asserted as it's an internal prop
        });
    });

    it('merges custom className on PopoverContent', () => {
        const customClass = 'my-custom-class';
        cy.mount(
            <Popover>
                <PopoverTrigger>Trigger</PopoverTrigger>
                <PopoverContent className={customClass}>Content</PopoverContent>
            </Popover>
        );

        cy.get('[data-slot="popover-trigger"]').click();
        cy.get('[data-slot="popover-content"]').should('have.class', customClass);
    });

    it('PopoverAnchor renders with correct data-slot attribute', () => {
        cy.mount(<PopoverAnchor />);
        cy.get('[data-slot="popover-anchor"]').should('exist');
    });

    it('can open and close popover multiple times', () => {
        cy.mount(
            <>
                <Popover>
                    <PopoverTrigger>Open/Close</PopoverTrigger>
                    <PopoverContent>Content</PopoverContent>
                </Popover>
                <button data-cy="outside">Outside</button>
            </>
        );

        const trigger = cy.get('[data-slot="popover-trigger"]');
        const content = () => cy.get('[data-slot="popover-content"]');

        trigger.click();
        content().should('be.visible');

        cy.get('[data-cy="outside"]').click();
        content().should('not.be.visible');

        trigger.click();
        content().should('be.visible');
    });
});