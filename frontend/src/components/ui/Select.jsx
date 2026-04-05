import { forwardRef } from "react";

const Select = forwardRef(function Select({ label, error, children, className = "", ...props }, ref) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text-secondary mb-1">
          {label}
        </label>
      )}
      <select
        ref={ref}
        className={`
          w-full rounded-lg border border-border px-3 py-2 text-sm text-text-primary bg-white
          focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-primary-600
          ${error ? "border-red-500 focus:ring-red-500" : ""}
          ${className}
        `}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
});

export default Select;
