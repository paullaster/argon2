import React from "react";
import { Search } from "lucide-react";

const FormNumberInput = ({
                           id,
                           value,
                           onChange,
                           placeholder = "Search",
                           required,
                           disabled,
                           styles = "",
                           inputStyles = "",
                    }: {
  id?: string;
  value: any;
  onChange: (value: any) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  styles?: string;
  inputStyles?: string;
}) => (
  <div className={`position-relative ${styles}`}>
    <Search
      className="position-absolute top-50 start-0 translate-middle-y ms-2 text-muted"
      size={16}
    />
    <input
      id={id || "search"}
      type="text"
      className={`form-control ps-4 ${inputStyles}`}
      value={value}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export default FormNumberInput;