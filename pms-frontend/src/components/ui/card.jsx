import React from "react";

export function Card({ className = "", children }) {
  return (
    <div className={`rounded-xl border shadow-sm bg-white p-4 ${className}`}>
      {children}
    </div>
  );
}

export function CardContent({ className = "", children }) {
  return <div className={className}>{children}</div>;
}
