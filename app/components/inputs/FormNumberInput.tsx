import React from "react";

const FormNumberInput = ({
                           label,
                           id,
                           value,
                           onChange,
                           placeholder = "",
                           required,
                           disabled,
                           styles,
                           textCenter = false,
                    }: {
  label?: string;
  id?: string;
  value: any;
  onChange: (value: any) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  styles?: string;
  textCenter?: boolean;
}) => (
  <div className={`form-group ${styles || ''}`}>
    {label && (
      <label className="form-label" htmlFor={id || label}>
        {label} {required && <span className="text-danger">*</span>}
      </label>
    )}
    <input
      type="text"
      className={`form-control ${textCenter ? 'text-center' : ''}`}
      id={id || "input"}
      value={value}
      onChange={(e) => {
        const value = e.target.value;
        const numValue = Number(e.target.value);
        if (value === '' || !isNaN(numValue)) {
          onChange(value === '' ? '' : numValue);
        }
      }}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
    />
  </div>
);

export default FormNumberInput;