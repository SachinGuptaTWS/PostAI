import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "sm" | "md" | "lg" | "none";
}

const paddings = {
  none: "0",
  sm: "16px",
  md: "24px",
  lg: "32px",
};

export default function Card({ padding = "md", className = "", style, children, ...props }: CardProps) {
  return (
    <div
      className={className}
      style={{
        background: "#ffffff",
        border: "1px solid #d1d5db",
        borderRadius: "10px",
        boxShadow: "0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)",
        padding: paddings[padding],
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
