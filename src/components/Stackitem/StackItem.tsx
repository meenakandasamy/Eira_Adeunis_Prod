import React from "react";
import { Card, CardContent } from "@/components/ui/card"; // shadcn card
import { cn } from "@/lib/utils";
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';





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
    const progressValue = parseFloat(value) || 0;
console.log(value);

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
{data === "Specific Yield" ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: 200,
                  height: 120,
                  fontSize: "15px",
                }}
              >
                <CircularProgressbar
                  value={progressValue}
                  maxValue={7}
                  circleRatio={0.5}
                  styles={buildStyles({
                    rotation: 0.75,
                    strokeLinecap: "round",
                    trailColor: "#e0e0e0",
                    pathColor: "#00C49F",
                    textColor: "transparent",
                    fontSize: "35px", // hide default text
                  })}
                />

                {/* Text shown outside the circle */}
                <div
                  style={{
                    position: "absolute",
                    top: "80%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    textAlign: "center",
                    fontSize: "15px",
                    color: "black",
                    lineHeight: "1.2",
                  }}
                >
                  <div>Specific Yield</div>
                  <div>{progressValue}</div>
                </div>
              </div>
            </div>):(  <div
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
          </div>)}
        
        </div>
      </CardContent>
    </Card>
  );
};
