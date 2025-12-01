import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";

export default function StringTable({ row }: { row: any[] }) {
  console.log(row);

  const excludedKeys = ["equipmentId", "date", "siteId", "displayName"];

  const dataKeys = Object.keys(row[0] || {})
    .filter(key => {
      if (excludedKeys.includes(key)) return false;

      // Remove keys where all row values are null or undefined
      const allValuesNull = row.every(r => r[key] == null);
      return !allValuesNull;
    })
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+$/)?.[0] ?? "0", 10);
      const numB = parseInt(b.match(/\d+$/)?.[0] ?? "0", 10);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    });

  const formatKeyName = (key: string) => {
    if (key.startsWith("inputCurrent_")) {
      // String rows represent input currents, append amps unit
      return `${key.replace("inputCurrent_", "String_")} (A)`;
    }
    return key;
  };

  return (
  <Card className="w-full overflow-hidden dark:bg-gray-800">
  <CardContent className="flex flex-col justify-between py-2 w-full overflow-hidden dark:bg-gray-800 dark:border-gray-100">
    {/* Responsive container */}
    <div className="w-full overflow-x-auto">
      <Table className="w-full min-w-max table-auto border-collapse">
        <TableHeader>
          <TableRow className="dark:bg-gray-800">
            <TableHead className="w-[120px] dark:bg-gray-500 text-xs sm:text-sm break-words">
             Parameter Name
            </TableHead>
            {row.map((item, idx) => (
              <TableHead
                key={idx}
                className="whitespace-normal break-words dark:bg-gray-500 text-xs sm:text-sm px-2 py-1"
                style={{ wordBreak: "break-word" }}
              >
                {item.displayName || `Inv-${idx + 1}`}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody className="[&>tr>td]:py-0 [&>tr>td]:text-xs sm:[&>tr>td]:text-sm">
          {dataKeys.map((keyName) => (
            <TableRow key={keyName}>
              <TableCell className="font-medium dark:bg-gray-500 text-xs sm:text-sm px-2 py-1 break-words">
                {formatKeyName(keyName)}
              </TableCell>
              {row.map((item, idx) => {
                const value = item[keyName];
                const isZero = value === 0 || Object.is(value, -0);
                const backgroundColor = isZero ? "#F7C4C4" : "#C6F1CC";
                const color = isZero ? "#FF0000" : "#008000";

                return (
                  <TableCell
                    key={idx}
                    className="px-2 py-1 text-center text-xs sm:text-sm"
                    style={{
                      backgroundColor,
                      color,
                      border: "2px solid #D2D2D2",
                      fontWeight: 700,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      lineHeight: "1rem",
                    }}
                  >
                    <span className="block truncate max-w-[100px] sm:max-w-[150px]">
                      {value}
                    </span>
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </CardContent>
</Card>

  );
}
