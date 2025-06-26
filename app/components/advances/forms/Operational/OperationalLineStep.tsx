"use client";

import { Trash2, Plus, ArrowUp } from "lucide-react";
import { ExpenseItem } from "../../../../types/advance";
import { useMySetups } from "../../../../context/SetupContext";
import { findObjectFromArray } from "../../../../utils/helpers";
import { useAdvance } from "../../../../context/AdvanceContext";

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
  const { expenseCodes, currencies, missionTypes, countries } = useMySetups();
  const { formData, isNew } = useAdvance();
  const showMileageColumn = expenses.some((e) => e.category === "Transport");
  const isTravel = advanceTpe === "TRAVEL";

  const selectedCurrency = findObjectFromArray(currencies, "code", currency)?.description as string;

  const createAddExpenseButton = () => {
    const isDisabled = !['Draft', undefined, null, ""].includes(formData?.imprestStatus);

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
              : formData?.status === 'Open' || formData?.status === 'Pending Approval'
                  ? formData?.status
                  : 'default'
  );

  const isEditable = ['Draft', undefined, null, ""].includes(formData?.imprestStatus);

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
              {expenses.filter(expense => !expense.isCashBack).map((exp, idx) => (
                  <tr key={`${idx}-${exp.expenseCode}`}>
                    <td>
                        <select
                            className="form-select"
                            value={exp.expenseCode}
                            onChange={(e) => onExpenseChange(idx, "expenseCode", e.target.value)}
                            disabled={!isEditable}
                        >
                            <option value="">-- Select Category --</option>
                            {formData.currencyCode === "KES" || formData.currencyCode === "Kenya Shillings" ? (
                                expenseCodes.filter(item => !item.isSecurityMoney).map((expenseCode) => (
                                    <option key={expenseCode.code} value={expenseCode.code}>
                                        {expenseCode.description} {expenseCode.isSecurityMoney}
                                    </option>
                                ))
                            ) : (
                                expenseCodes.map((expenseCode) => (
                                    <option key={expenseCode.code} value={expenseCode.code}>
                                        {expenseCode.description}
                                    </option>
                                ))
                            )}
                        </select>
                    </td>
                      <td>
                          {(() => {
                              const expenseItem = expenseCodes.find(item => item.code === exp.expenseCode);
                              const maxAmount = expenseItem?.maximumAmount;
                              const isDisabled = !isEditable || exp.expenseCode === "PERDIEM";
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
                                              // Option 1: Cap at maximum amount
                                              onExpenseChange(idx, "unitCost", maxAmount);

                                              // Option 2: Or reject values above maximum
                                              // return; // Don't update if exceeds max
                                          } else {
                                              onExpenseChange(idx, "unitCost", value);
                                          }
                                      }
                                  }
                              };

                              return (
                                  <input
                                      {...commonProps}
                                      // Add any SecurityMoney-specific props here if needed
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
                          <td>
                            <select
                                className="form-select"
                                value={exp.missionCountry}
                                onChange={(e) => onExpenseChange(idx, "missionCountry", e.target.value)}
                                disabled={!isEditable || exp.expenseCode !== "PERDIEM"}
                                style={
                                  !isEditable || exp.expenseCode !== "PERDIEM"
                                      ? { backgroundColor: '#F1F1F1', color: '#6B7280', cursor: 'not-allowed' }
                                      : {}
                                }
                            >
                              <option value="">-- Select Country --</option>
                              {countries.map((country) => (
                                  <option key={country.code} value={country.code}>
                                    {country.name}
                                  </option>
                              ))}
                            </select>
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
              ))}
              </tbody>
            </table>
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