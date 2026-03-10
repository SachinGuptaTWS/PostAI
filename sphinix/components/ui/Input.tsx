"use client";

import { InputHTMLAttributes, forwardRef, useState } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className = "", onFocus, onBlur, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    const [focused, setFocused] = useState(false);

    const borderColor = error ? "#f87171" : focused ? "#2563eb" : "#d1d5db";
    const boxShadow = focused
      ? error
        ? "0 0 0 3px rgba(248,113,113,0.15)"
        : "0 0 0 3px rgba(37,99,235,0.12)"
      : "none";

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={inputId}
            style={{ fontSize: "14px", fontWeight: 500, color: "#374151" }}
          >
            {label}
            {props.required && (
              <span style={{ color: "#ef4444", marginLeft: "3px" }} aria-hidden="true">*</span>
            )}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          style={{
            display: "block",
            width: "100%",
            borderRadius: "6px",
            border: `1px solid ${borderColor}`,
            padding: "8px 12px",
            fontSize: "14px",
            color: "#111827",
            background: props.disabled ? "#f9fafb" : "#ffffff",
            outline: "none",
            boxShadow,
            transition: "border-color 0.15s, box-shadow 0.15s",
            cursor: props.disabled ? "not-allowed" : "text",
          }}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          placeholder={props.placeholder}
          {...props}
        />
        {error && (
          <p style={{ fontSize: "12px", color: "#dc2626" }} role="alert">{error}</p>
        )}
        {hint && !error && (
          <p style={{ fontSize: "12px", color: "#6b7280" }}>{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
