import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  padding?: boolean;
  children: React.ReactNode;
}

function Card({
  className,
  hover = false,
  padding = true,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "card",
        hover && "card-hover",
        padding && "p-4 md:p-6",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Card };
