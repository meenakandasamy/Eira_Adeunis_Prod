import React from "react";
import { Edit } from "lucide-react";
import { Table, TableBody, TableHeader } from "../ui/table";
import { TableHeaderRow } from "./TableHeader";
import { TableRowComponent } from "./TableRow";
import { Card, CardContent } from "@/components/ui/card";
import type { Row, HeadCell } from "@/types/table";
import { Button } from "@/components/ui/button";

interface SubscriptionTableProps {
  headcells: HeadCell[];
  rows: Row[];
  access?: { hasUpdateAccess: boolean };
  onEdit: (row: Row) => void;
}

export const SubscriptionTable = ({
  headcells,
  rows,
  access = { hasUpdateAccess: true },
  onEdit,
}: SubscriptionTableProps) => {
  const visibleHeadCells = headcells.filter((c) => c.view);

  // restrict to 5 rows max
  const limitedRows = rows.slice(0, 5);

  function optionPopup(row: Row) {
    return (
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          disabled={!access.hasUpdateAccess}
          size="icon"
          className="cursor-pointer h-6 w-6 p-0"
          onClick={() => onEdit(row)}
        >
          <Edit className="w-3 h-3" />
        </Button>
      </div>
    );
  }

  return (
    <Card className="bg-white dark:bg-gray-900 dark:text-gray-100">
      <CardContent className="px-2 py-2">
        <div className="overflow-hidden">
          <Table height="25dvh" className="text-sm">
            <TableHeader>
              <TableHeaderRow
                headcells={visibleHeadCells}
                sortConfig={null}
                onSort={() => {}}
                className="h-8 text-xs"
              />
            </TableHeader>

            <TableBody>
              {limitedRows.length > 0 ? (
                limitedRows.map((row, idx) => (
                  <TableRowComponent
                    key={idx}
                    row={row}
                    headcells={visibleHeadCells}
                    optionPopup={optionPopup}
                    onClick={() => {}}
                    selectedRowId={""}
                    className="h-8 text-sm"
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan={visibleHeadCells.length}
                    className="text-center py-3 text-gray-500 dark:text-gray-300"
                  >
                    No Subscription Found
                  </td>
                </tr>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};
