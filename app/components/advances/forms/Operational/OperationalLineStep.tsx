"use client";

import { ArrowUp, DollarSign, Plus, Trash2 } from "lucide-react";
import { ExpenseItem } from "../../../../types/advance";
import { useMySetups } from "../../../../context/SetupContext";
import { findObjectFromArray } from "../../../../utils/helpers";
import { useAdvance } from "../../../../context/AdvanceContext";
import React, { useMemo } from "react";
import Select from "react-select";

interface OperationalLineStepProps {
    expenses: ExpenseItem[];
    buttonsArray: (status: string) => any[];
    onExpenseChange: <K extends keyof ExpenseItem>(
        index: number,
        field: K,
        value: ExpenseItem[K]
    ) => void;
    onFileChange: (index: number, file: File | null) => void;
    onRemoveExpense: (index: number) => void;
    onAddExpense: () => void;
    onCancel: () => void;
    currency: string;
    advanceTpe: string;
}

export default function OperationalLineStep({
                                                expenses,
                                                buttonsArray,
                                                onExpenseChange,
                                                onRemoveExpense,
                                                onAddExpense,
                                                onCancel,
                                                currency,
                                                advanceTpe,
                                            }: OperationalLineStepProps) {
    const { expenseCodes, globalCurrencies, missionTypes, countriesRegions } = useMySetups();
    const { formData, isNew } = useAdvance();
    const showMileageColumn = expenses.some((e) => e.category === "Transport");

    // Memoize isTravel calculation
    // const isTravel = useMemo(() => {
    //     const travelStatus = imprestTypes.find(type => type.code === advanceTpe)?.isTravel ?? false;
    //     console.log('Recalculated isTravel:', travelStatus); // Debug log
    //     return travelStatus;
    // }, [advanceTpe, imprestTypes]);

    const isTravel = useMemo(() => {
        return advanceTpe?.toUpperCase().includes('TRAVEL') ?? false;
    }, [advanceTpe]);

    const perdiemType = ["Full Board","Half Board","Bed & Breakfast", "BedBed Only"];


    const selectedCurrency = findObjectFromArray(globalCurrencies, "code", currency)?.description as string;

    // Get all selected expense codes from other expense lines
    const getSelectedExpenseCodes = (currentIndex: number) => {
        return expenses
            .filter((_, idx) => idx !== currentIndex) // Exclude current line
            .map(exp => exp.expenseCode)
            .filter(code => code); // Filter out empty/null/undefined
    };

    const createAddExpenseButton = () => {
        const isDisabled = !['Draft', "Rejected", undefined, null, ""].includes(formData?.imprestStatus);

        return (
            <button
                type="button"
                className="btn btn-success d-flex align-items-center gap-1"
                onClick={onAddExpense}
                disabled={isDisabled}
            >
                <Plus size={16} />
                Add Expense Line
            </button>
        );
    };

    const buttonSet = buttonsArray(
        isNew ? 'isNew'
            : formData?.imprestStatus === 'Issued' ? 'Issued'
                : formData?.status === 'Open' || formData?.status === 'Rejected' || formData?.status === 'Pending Approval'
                    ? formData?.status
                    : 'default'
    );

    const isEditable = ['Draft', "Rejected", undefined, null, ""].includes(formData?.imprestStatus);

    return (
        <>
            <div className="card mb-4">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                    <h5 className="mb-0 text-dark">Step 2: Expense Details</h5>
                    {createAddExpenseButton()}
                </div>
                <div className="card-body">
                    <table className="table table-bordered mb-0 align-middle">
                        <thead className="table-light">
                        <tr>
                            <th>Category</th>
                            {isTravel && (
                                <th>Type</th>
                            )}
                            <th>Amount ({formData.currencyCode === "KES" || formData.currencyCode === "Kenya Shillings" ? 'KES' : formData.currencyCode})</th>
                            {showMileageColumn && <th>Mileage</th>}
                            {isTravel && (
                                <>
                                    <th>Mission Type</th>
                                    <th>Country</th>
                                    <th>Number of Days</th>
                                </>
                            )}
                            <th>Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {expenses.filter(expense => !expense.isCashBack).map((exp, idx) => {
                            // Get selected expense codes from other lines
                            const selectedExpenseCodes = getSelectedExpenseCodes(idx);

                            // Filter available expense codes
                            const availableExpenseCodes = (formData.currencyCode === "KES" || formData.currencyCode === "Kenya Shillings")
                                ? expenseCodes.filter(item =>
                                    !item.isSecurityMoney &&
                                    (!selectedExpenseCodes.includes(item.code) || // Not selected in other lines
                                        item.code === exp.expenseCode || item.allowMultipleSelection // Or is the current selection
                                    ))
                                : expenseCodes.filter(item =>
                                    (!selectedExpenseCodes.includes(item.code)) ||
                                    item.code === exp.expenseCode || item.allowMultipleSelection
                                );

                            return (
                                <tr key={`${idx}-${exp.expenseCode}`}>
                                    <td>
                                        <select
                                            className="form-select"
                                            value={exp.expenseCode}
                                            onChange={(e) => onExpenseChange(idx, "expenseCode", e.target.value)}
                                            disabled={!isEditable}
                                        >
                                            <option value="">-- Select Category --</option>
                                            {availableExpenseCodes.map((expenseCode) => (
                                                <option key={expenseCode.code} value={expenseCode.code}>
                                                    {expenseCode.description}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    {isTravel && (
                                        <td>
                                            <select
                                                className="form-select"
                                                value={exp.perdiemType}
                                                onChange={(e) => onExpenseChange(idx, "perdiemType", e.target.value)}
                                                disabled={!isEditable || exp.expenseCode !== "PERDIEM"}
                                                style={
                                                    !isEditable || exp.expenseCode !== "PERDIEM"
                                                        ? { backgroundColor: '#F1F1F1', color: '#6B7280', cursor: 'not-allowed' }
                                                        : {}
                                                }
                                            >
                                                <option value="">-- Select Mission Type --</option>
                                                {perdiemType.map((type) => (
                                                    <option key={type} value={type}>
                                                        {type} {exp.perdiemType}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                    )}
                                    <td>
                                        {(() => {
                                            const expenseItem = expenseCodes.find(item => item.code === exp.expenseCode);
                                            const maxAmount = expenseItem?.maximumAmount;
                                            const isPerdiem = exp.expenseCode === "PERDIEM";
                                            const isFullBoard = exp.perdiemType === "Full Board";
                                            const isDisabled = !isEditable || (isPerdiem && isFullBoard);
                                            const disabledStyle = isDisabled
                                                ? { backgroundColor: '#F1F1F1', color: '#6B7280', cursor: 'not-allowed' }
                                                : {};

                                            const commonProps = {
                                                className: "form-control",
                                                value: isNaN(exp.unitCost) ? "" : exp.unitCost,
                                                placeholder: maxAmount ? `(max ${maxAmount} ${selectedCurrency})` : "Enter Amount",
                                                disabled: isDisabled,
                                                style: disabledStyle,
                                                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                                                    const value = Number(e.target.value);
                                                    if (e.target.value === "") {
                                                        onExpenseChange(idx, "unitCost", Number(e.target.value));
                                                    }
                                                    else if (!isNaN(value)) {
                                                        if (maxAmount && value > maxAmount) {
                                                            onExpenseChange(idx, "unitCost", maxAmount);
                                                        } else {
                                                            onExpenseChange(idx, "unitCost", value);
                                                        }
                                                    }
                                                }
                                            };

                                            return (
                                                <input
                                                    {...commonProps}
                                                />
                                            );
                                        })()}
                                    </td>
                                    {showMileageColumn && (
                                        <td>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={exp.mileage}
                                                onChange={(e) => onExpenseChange(idx, "mileage", e.target.value)}
                                                placeholder="Mileage"
                                                disabled={!isEditable}
                                            />
                                         </td>
                                    )}
                                    {isTravel && (
                                        <>
                                            <td>
                                                <select
                                                    className="form-select"
                                                    value={exp.missionType}
                                                    onChange={(e) => onExpenseChange(idx, "missionType", e.target.value)}
                                                    disabled={!isEditable || exp.expenseCode !== "PERDIEM"}
                                                    style={
                                                        !isEditable || exp.expenseCode !== "PERDIEM"
                                                            ? { backgroundColor: '#F1F1F1', color: '#6B7280', cursor: 'not-allowed' }
                                                            : {}
                                                    }
                                                >
                                                    <option value="">-- Select Mission Type --</option>
                                                    {missionTypes.map((mission) => (
                                                        <option key={mission.code} value={mission.code}>
                                                            {mission.description}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td style={{ minWidth: '200px' }}>
                                                <Select
                                                    className="basic-single"
                                                    classNamePrefix="select"
                                                    value={countriesRegions.find(country => country.code === exp.missionCountry) || null}
                                                    onChange={(selectedOption) => onExpenseChange(idx, "missionCountry", selectedOption?.code || "")}
                                                    options={countriesRegions}
                                                    getOptionLabel={(option) => option.name}
                                                    getOptionValue={(option) => option.code}
                                                    isSearchable
                                                    placeholder="Select Country"
                                                    isDisabled={!isEditable || exp.expenseCode !== "PERDIEM"}
                                                    styles={{
                                                        control: (provided) => ({
                                                            ...provided,
                                                            backgroundColor: !isEditable || exp.expenseCode !== "PERDIEM" ? '#F1F1F1' : provided.backgroundColor,
                                                            color: !isEditable || exp.expenseCode !== "PERDIEM" ? '#6B7280' : provided.color,
                                                            cursor: !isEditable || exp.expenseCode !== "PERDIEM" ? 'not-allowed' : provided.cursor,
                                                            minHeight: '38px',
                                                        }),
                                                        option: (provided, state) => ({
                                                            ...provided,
                                                            color: '#1F2937',
                                                            backgroundColor: state.isSelected ? '#E5E7EB' : state.isFocused ? '#F3F4F6' : 'white',
                                                        }),
                                                        singleValue: (provided) => ({
                                                            ...provided,
                                                            color: !isEditable || exp.expenseCode !== "PERDIEM" ? '#6B7280' : provided.color,
                                                        }),
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    className="form-control"
                                                    value={exp.Quantity}
                                                    onChange={(e) => onExpenseChange(idx, "Quantity", Number(e.target.value))}
                                                    placeholder="Days"
                                                    disabled={
                                                        !isEditable ||
                                                        (expenseCodes?.find(item => item.code === exp?.expenseCode)?.isSecurityMoney ?? false)
                                                    }
                                                />
                                            </td>
                                        </>
                                    )}
                                    <td className="text-center d-flex gap-1 justify-content-center">
                                        {isEditable && (
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => onRemoveExpense(idx)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>

                    {expenses.filter(expense => expense.isCashBack).map((exp) => (
                        <div key={exp.lineNo} className="mt-3">
                            <h5 className="mb-3">{exp.cashBackAmount < 0 ? "Expense Claim" : "Cashback Requests"}</h5>
                            {expenses
                                .filter(line => line.isCashBack)
                                .map((exp, idx) => (
                                    <div key={exp.lineNo} className="border-0 border-bottom">
                                        <div className="" id={`heading-${idx}`}>
                                            <div className="accordion-button collapsed bg-white text-black fw-medium py-2 px-3 border-0 shadow-none">
                                                <div className="d-flex align-items-center justify-content-between w-100 me-2">
                                                    <div className="d-flex align-items-center flex-grow-1">
                                                        <div className="bg-danger rounded-circle p-1 me-2">
                                                            <DollarSign size={12} className="text-white" />
                                                        </div>
                                                        <div className="me-3">
                                                            <div className="fw-bold text-black small">
                                                                {exp.description || exp.expenseCode}
                                                            </div>
                                                            <small className="text-black-50">
                                                                Line #{exp.lineNo}
                                                            </small>
                                                        </div>
                                                    </div>
                                                    <div className="d-flex align-items-center gap-3 flex-shrink-0">
                                                        <div className="text-center">
                                                            <div className="small text-black-50">Payment Reference</div>
                                                            <div className="fw-medium small text-black">
                                                                {exp.paymentReference}
                                                            </div>
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="small text-black-50">Payment Method</div>
                                                            <div className="fw-medium small text-black">
                                                                {exp.paymentMethod}
                                                            </div>
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="small text-black-50">Amount</div>
                                                            <span className="badge bg-danger text-white small">
                                                                {exp.currencyCode === "" ? "KES" : exp.currencyCode} {exp.cashBackAmount?.toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    ))}
                </div>
            </div>

            <div className="row mb-4">
                <div className="d-flex gap-2">
                    <button
                        type="button"
                        className="btn btn-outline-secondary d-flex align-items-center gap-2"
                        onClick={onCancel}
                    >
                        <ArrowUp size={16} />
                        Previous Step
                    </button>
                    {buttonSet
                        .filter((btn) => btn.stepTwo)
                        .map((button) => (
                            <button
                                key={button.id}
                                type="button"
                                className={button.classes}
                                onClick={button.action}
                            >
                                {button.icon}
                                {button.label}
                            </button>
                        ))}
                </div>
            </div>
        </>
    );
}