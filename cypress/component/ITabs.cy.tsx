import React from 'react';
import { ITabs } from '@/components/common/ITabs';

describe('<ITabs />', () => {
    const tabs = [
        { label: 'Tab 1', value: 'tab1', content: <div data-testid="tab1-content">Tab 1 Content</div> },
        { label: 'Tab 2', value: 'tab2', content: <div data-testid="tab2-content">Tab 2 Content</div> },
        { label: 'Tab 3', value: 'tab3', content: <div data-testid="tab3-content">Tab 3 Content</div> },
    ];

    it('mounts and shows default tab content', () => {
        cy.mount(<ITabs defaultValue="tab1" tabs={tabs} />);
        cy.contains('Tab 1').should('exist');
        cy.get('[data-testid="tab1-content"]').should('be.visible');
        cy.get('[data-testid="tab2-content"]').should('not.exist');
    });

    it('switches tab content on click', () => {
        cy.mount(<ITabs defaultValue="tab1" tabs={tabs} />);
        cy.contains('Tab 2').click();
        cy.get('[data-testid="tab2-content"]').should('be.visible');
        cy.get('[data-testid="tab1-content"]').should('not.exist');
    });

    it('calls `onTabChange` when a tab is clicked', () => {
        const onTabChange = cy.stub().as('onTabChange');
        cy.mount(<ITabs defaultValue="tab1" tabs={tabs} onTabChange={onTabChange} />);

        cy.contains('Tab 3').click();
        cy.get('@onTabChange').should('have.been.calledWith', 'tab3');
    });

    it('respects controlled `value` prop', () => {
        const ControlledTabs = () => {
            const [activeTab, setActiveTab] = React.useState('tab2');
            return <ITabs value={activeTab} onTabChange={setActiveTab} defaultValue="tab1" tabs={tabs} />;
        };

        cy.mount(<ControlledTabs />);
        cy.get('[data-testid="tab2-content"]').should('be.visible');
        cy.get('[data-testid="tab1-content"]').should('not.exist');
    });

    it('renders all tab triggers', () => {
        cy.mount(<ITabs defaultValue="tab1" tabs={tabs} />);
        tabs.forEach(tab => {
            cy.contains(tab.label).should('exist');
        });
    });
});
