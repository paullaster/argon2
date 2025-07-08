"use client";

import { forwardRef } from "react";

interface DropdownItem {
  content: string;
  onClick?: (e: React.MouseEvent) => void;
  datatype?: string;
  disabled?: boolean;
}

interface DropdownMenuProps {
  show: boolean;
  setShow: (show: boolean) => void;
  buttonContent: React.ReactNode;
  buttonClass: string;
  items: DropdownItem[];
}

const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(
  ({show, setShow, buttonContent, buttonClass, items}, ref) => {
    const handleDropdownToggle = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShow(!show);
    };

    return (
      <div className="dropup position-relative" ref={ref}>
        <button
          className={`btn btn-sm d-flex align-items-center gap-1 dropdown-toggle ${buttonClass}`}
          onClick={handleDropdownToggle}
          type="button"
        >
          {buttonContent}
        </button>
        {show && (
          <div
            className="dropdown-menu show shadow-sm"
            style={{
              bottom: "100%",
              left: 0,
              top: "auto",
              zIndex: 9999,
              position: "absolute",
              minWidth: "150px",
              marginBottom: "4px",
            }}
          >
            {items.map((item, index) => (
              <button
                key={index}
                className="dropdown-item"
                datatype={item.datatype}
                onClick={item.onClick}
                disabled={item.disabled}
                type="button"
              >
                {item.content}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
);

DropdownMenu.displayName = "DropdownMenu";

export default DropdownMenu;