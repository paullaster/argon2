import React, { useMemo, useState } from "react";

const FormInput = ({
                     label,
                     id,
                     value,
                     onChange,
                     type = "text",
                     placeholder = "",
                     required,
                     disabled,
                     styles,
                     min,
                       helperText
                   }: {
  label?: string;
  id?: string;
  value: any;
  onChange: (value: any) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  styles?: string;
  min?: string;
    helperText?: string,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  // Show placeholder only for date inputs when empty and not focused
  const showDatePlaceholder = type === "date" && !value && !isFocused;

  const inputStyles: Record<string, any> = useMemo(() => {
    return showDatePlaceholder
      ? {position: "relative", zIndex: 1, color: "transparent"}
      : {position: "relative", zIndex: 1};
  }, [showDatePlaceholder]);

  return (
    <div className={`form-group ${styles || 'input'}`}>
      {label && (
        <label className="form-label" htmlFor={id || label}>
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <div style={{position: "relative"}}>
        <input
          type={type}
          className="form-control"
          id={id || "input"}
          value={value}
          min={min}
          onChange={(e) => onChange(e.target.value)}
          placeholder={type === "date" ? undefined : placeholder} // Don't use placeholder for date inputs
          required={required}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={inputStyles}
        />
        {showDatePlaceholder && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "12px",
              transform: "translateY(-50%)",
              zIndex: 1,
              color: "#6c757d",
              pointerEvents: "none",
            }}
          >
            {placeholder || "Select a date"}
          </div>
        )}
          {helperText && (
              <small className="d-block text-muted mt-1">
                  {helperText}
              </small>
          )}
      </div>
    </div>
  );
};

export default FormInput;
