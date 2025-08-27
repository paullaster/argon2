import React from "react";
import Select from "react-select";

const customSelectStyles = {
  control: (base: any, state: any) => ({
    ...base,
    borderColor: state.isFocused ? "#198754" : base.borderColor,
    minHeight: 38,
  }),
  menu: (base: any) => ({
    ...base,
    zIndex: 9999,
  }),
};

interface Option {
  code: string;
  description: string;
}

const FormSelect = ({
                      label,
                      id,
                      value,
                      onChange,
                      options,
                      required,
                      disabled,
                      placeholder = "-- Select --",
                      styles,
                      isSearchable = false,
                      helperText,
                    }: {
  label?: string;
  id?: string;
  value: any;
  onChange: (value: any) => void;
  options: Option[];
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  styles?: string;
  isSearchable?: boolean;
    helperText?: string;
}) => {
  const handleSelectChange = (selectedOption: Option) => {
    onChange(selectedOption?.code || "");
  }
  return (
    <div className={`form-group ${styles || ''}`}>
      {label && (
        <label className="form-label" htmlFor={id || 'select'}>
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}

      <Select
        id={id || "select"}
        value={options.find((option) => option.code === value)}
        onChange={handleSelectChange}
        getOptionLabel={(option) => option.description}
        getOptionValue={(option) => option.code}
        options={options}
        isSearchable={isSearchable}
        isClearable
        placeholder={placeholder}
        required={required}
        isDisabled={disabled}
        styles={{...customSelectStyles}}
      />
        {helperText && (
            <small className="d-block text-muted mt-1">
                {helperText}
            </small>
        )}
    </div>
  );
}

export default FormSelect;
