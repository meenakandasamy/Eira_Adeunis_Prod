import { ISelect } from "@/components/common/ISelect";


const sampleOptions = [
    { label: 'Option 1', value: '1' },
    { label: 'Option 2', value: '2' },
    { label: 'Option 3', value: '3' },
];

describe('<ISelect />', () => {
    it('mounts', () => {
        cy.mount(
            <ISelect
                ID="test-select"
                options={sampleOptions}
                placeholder="Select an option"
                onChange={cy.stub()}
            />
        );

        cy.get('[aria-label="test-selecttrigger"]').should('exist');
    });

    it('displays placeholder when no value is selected', () => {
        cy.mount(
            <ISelect
                ID="test-select"
                options={sampleOptions}
                placeholder="Select an option"
                onChange={cy.stub()}
            />
        );

        cy.get('[aria-label="test-selecttrigger"]').should('contain.text', 'Select an option');
    });

    it('renders all options correctly', () => {
        cy.mount(
            <ISelect
                ID="test-select"
                options={sampleOptions}
                placeholder="Select an option"
                onChange={cy.stub()}
            />
        );

        cy.get('[aria-label="test-selecttrigger"]').click();

        sampleOptions.forEach((opt) => {
            cy.get(`[id="${opt.value}"]`).should('contain.text', opt.label);
        });
    });

    it('calls onChange with correct value when an option is selected', () => {
        const onChange = cy.stub().as('onChangeHandler');

        cy.mount(
            <ISelect
                ID="test-select"
                options={sampleOptions}
                placeholder="Select an option"
                onChange={onChange}
            />
        );

        cy.get('[aria-label="test-selecttrigger"]').click();
        cy.get(`[id="2"]`).click();

        cy.get('@onChangeHandler').should('have.been.calledWith', '2');
    });

    it('renders with the correct selected value', () => {
        cy.mount(
            <ISelect
                ID="test-select"
                options={sampleOptions}
                placeholder="Select an option"
                onChange={cy.stub()}
                value="3"
            />
        );

        cy.get('[aria-label="test-selecttrigger"]').should('contain.text', 'Option 3');
    });

});
