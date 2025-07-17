import React from "react";
import { Card, CardContent } from "@/components/ui/card"; // shadcn card
import { cn } from "@/lib/utils";

type StackItemsProps = {
  data?: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  value: string | number;
  subvalue?: string | number;
  backgroundColor?: string;
  color?: string;
  redirectTo?: () => void;
};

export const StackItems: React.FC<StackItemsProps> = ({
  data,
  title,
  subtitle,
  icon,
  value,
  subvalue,
  backgroundColor,
  color,
  redirectTo,
}) => {
  // Safely convert value and subvalue to strings for splitting
  const [mainValue, unit] = String(value || "").split(" ");
  const [submain, units] = String(subvalue || "").split(" ");

  return (
    <Card
      className={cn("w-full", backgroundColor ? "" : "bg-white")}
      style={{ backgroundColor: backgroundColor || undefined }}
    >
      <CardContent className="flex justify-between items-center gap-8">
        <div
          className="stack-item"
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            color: color || "black",
            cursor: redirectTo ? "pointer" : "default",
          }}
          onClick={() => {
            if (redirectTo) redirectTo();
          }}
        >
          <div
            style={{
              fontSize: "medium",
              width: "100%",
              height: "100%",
              justifyContent: "space-evenly",
            }}
          >
            <div>
              <span style={{ fontWeight: "bold", fontSize: "27px" }}>
                {mainValue}
              </span>
              {unit && <span style={{ fontSize: "14px", marginLeft: "4px" }}>{unit}</span>}
              <br />
              <span>{title}</span>
            </div>
            <div
              style={{
                marginLeft: "auto",
                textAlign: "right",
                marginTop: "5%",
              }}
            >
              <span>{subtitle}</span>
              <br />
              <span style={{ fontWeight: "bold", fontSize: "27px" }}>{submain}</span>
              {units && <span style={{ fontSize: "14px", marginLeft: "4px" }}>{units}</span>}
              <br />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
