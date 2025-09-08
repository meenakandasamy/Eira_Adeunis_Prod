import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';

describe('<Table />', () => {
    it('mounts and renders table container and table', () => {
        cy.mount(
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Header</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell>Cell</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        );

        cy.get('[data-slot="table-container"]').should('exist');
        cy.get('[data-slot="table"]').should('exist');
    });

    it('applies custom height correctly', () => {
        cy.mount(<Table height="400px" />);
        cy.get('[data-slot="table-container"]')
            .should('have.attr', 'style')
            .and('include', 'height: 400px');
    });

    it('renders table header, body, row, cell, and caption correctly', () => {
        cy.mount(
            <Table>
                <TableCaption>Test caption</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Col 1</TableHead>
                        <TableHead>Col 2</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell>Val 1</TableCell>
                        <TableCell>Val 2</TableCell>
                    </TableRow>
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell>Footer 1</TableCell>
                        <TableCell>Footer 2</TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
        );

        cy.get('[data-slot="table-caption"]').should('contain.text', 'Test caption');
        cy.get('[data-slot="table-header"]').should('exist');
        cy.get('[data-slot="table-body"]').should('exist');
        cy.get('[data-slot="table-footer"]').should('exist');
        cy.get('[data-slot="table-row"]').should('have.length', 3);
        cy.get('[data-slot="table-head"]').should('have.length', 2);
        cy.get('[data-slot="table-cell"]').should('have.length', 4);
    });

    it('renders correctly with no children (edge case)', () => {
        cy.mount(<Table />);
        cy.get('[data-slot="table"]').should('exist');
    });

    it('renders custom className', () => {
        cy.mount(<Table className="custom-table-class" />);
        cy.get('[data-slot="table"]').should('have.class', 'custom-table-class');
    });

    it('allows dynamic table data rendering', () => {
        const data = [
            { name: 'Alice', age: 28 },
            { name: 'Bob', age: 32 },
        ];

        cy.mount(
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Age</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((person) => (
                        <TableRow key={person.name}>
                            <TableCell>{person.name}</TableCell>
                            <TableCell>{person.age}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );

        cy.get('[data-slot="table-cell"]').should('have.length', 4);
        cy.contains('Alice');
        cy.contains('32');
    });
});
