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
      return key.replace("inputCurrent_", "String_");
    }
    return key;
  };

  return (
    <Card className="w-full overflow-hidden dark:bg-gray-800  ">
      <CardContent className="flex flex-col justify-between py-2 w-full overflow-hidden dark:bg-gray-800 dark:border-gray-100">
        <div className="w-full overflow-auto ">
          <Table className="w-full table-fixed ">
         <TableHeader>
  <TableRow className="dark:bg-gray-800">
    <TableHead className="w-[100px] dark:bg-gray-500 ">Display Name</TableHead>
    {row.map((item, idx) => (
      <TableHead
        key={idx}
        className="whitespace-normal break-words dark:bg-gray-500"
        style={{ wordBreak: "break-word" }}
      >
        {item.displayName || `Inv-${idx + 1}`}
      </TableHead>
    ))}
  </TableRow>
</TableHeader>

            <TableBody className="[&>tr>td]:py-0 [&>tr>td]:text-sm">
              {dataKeys.map((keyName) => (
                <TableRow key={keyName}>
                  <TableCell className="font-medium dark:bg-gray-500">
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
  style={{
    backgroundColor,
    color,
    border: "3px solid #D2D2D2",
    maxWidth: "100px",
    fontWeight: 700,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    paddingTop: 2, // reduced padding
    paddingBottom: 2,
    lineHeight: "1rem", // tighter line height
    height: "2px", // explicitly set row height
  }}
>
  {value}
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
