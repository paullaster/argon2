"use client";

import React, { useState } from "react";
import "./SalaryAdvanceForm.css";
import VerticalProgressCard from "./VerticalProgressCard";
import OperationalHeaderStep from "./Operational/OperationalHeaderStep";
import OperationalLineStep from "./Operational/OperationalLineStep";
import {
  ExpenseItem,
  FormData,
  SalaryAdvanceData,
} from "../../../types/advance";
import {
  checkIfMissingRequiredProperty,
  constructDimension,
  findObjectFromArray,
  removeNullAndUndefinedFromObject,
  removeObjectProps,
  safeTypechecker,
  // suggestImprestType,
} from "../../../utils/helpers";
import { useMySetups } from "../../../context/SetupContext";
import { useSession } from "next-auth/react";
import {
  batchRequest,
  codeUnit,
  createResource, deleteResource,
  getResource,
  patchResource,
  putResource,
} from "../../../lib/api/http";
import Swal from "sweetalert2";
import { formatDate } from "../../../utils/dateFormats";
import {
  batchRequestOptions,
  BatchRequestResponse,
  RequestResponse,
} from "../../../types/options";
import { useAdvance } from "../../../context/AdvanceContext";
import { ArrowDown, Check, RefreshCw, Undo2, XCircle, Repeat } from "lucide-react";
import { usePageLoader } from "../../../context/PageLoaderContext";

interface ValidateLine {
  expenseRequestOption?: Array<Record<string, any>>;
  patchBatchRequestOptions?: Array<Record<string, any>>;
}

export default function OperationalAdvanceForm({
  closeModalHandler,
  openSettlementModalFactory,
}: {
  closeModalHandler?: () => void;
  openSettlementModalFactory?: (data: FormData, ...args: any) => void;
}) {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const {
    paymentMethods,
    employeeBanks,
    DEPARTMENTS,
    PROJECT,
    OC,
    expenseCodes,
    fetchSetups,
  } = useMySetups();
  const { formData, expenses, actions, isEditing } = useAdvance();
  const { dispatcher, fetchLineSetup } = actions;
  const { actions: loaderActions } = usePageLoader();
  const { dispatcher: loaderDispatcher } = loaderActions;
  const { data } = useSession();

  function isValidStatus(status: any): status is SalaryAdvanceData["status"] {
    return [
      "Open",
      "Pending Approval",
      "Released",
      "Settled",
      "Accounted",
      "Rejected",
      "Issued",
    ].includes(status);
  }

  const handleFormChange = (field: keyof FormData, value: string) => {
    dispatcher({
      type: "CHANGE_ADVANCE_FORMDATA_FIELD",
      payload: { [field]: value },
    });
    handleSettingPaymentMethodType(field, value);
    // handleSettingReletedTravelRequestControl(field, value);
    fetchBankBranchesIfBankIsSet(field, value);
    if (field === 'currencyCode') {
      updateEmployeeBank(false, value);
    }
  };
  async function fetchBankBranchesIfBankIsSet(
    property: keyof FormData,
    value: string
  ) {
    if (property === "bankCode" && value) {
      await getBankBranches(value);
    }
  }
  // async function handleSettingReletedTravelRequestControl(field: keyof FormData, value: string) {
  //   const assumedImprestTypes = ["OPERATION", "TRAVEL"];
  //   let imprestType: string;
  //   if (field === 'imprestType') {
  //     for (const type of assumedImprestTypes) {
  //       const suggestedType = suggestImprestType(type, value);
  //       if (suggestedType)
  //         imprestType = suggestedType;
  //     }
  //     switch (imprestType) {
  //       case 'TRAVEL': {
  //         loaderDispatcher({
  //           type: 'PATCH_LOADING_STATE',
  //           payload: {
  //             loading: true,
  //             message: '',
  //           }
  //         });
  //         if (data.user.profile.type === 'Employee') {
  //           await fetchSetups([
  //             {
  //               'travelRequests': {
  //                 filters: {
  //                   documentType: 'Employee',
  //                   travellerNo: data?.user?.profile?.no,
  //                   approvalStatus: 'Released',
  //                 }
  //               }
  //             }
  //           ]);
  //           dispatcher({
  //             type: 'SET_SHOW_ASSOCIATED_TRAVEL_REQUEST_CONTROL',
  //             payload: true,
  //           });
  //         };
  //         loaderDispatcher({
  //           type: 'PATCH_LOADING_STATE',
  //           payload: {
  //             loading: false,
  //             message: '',
  //           }
  //         });
  //         break;
  //       };
  //       default: {
  //         dispatcher({
  //           type: 'SET_SHOW_ASSOCIATED_TRAVEL_REQUEST_CONTROL',
  //           payload: false,
  //         });
  //       }
  //     }
  //   }
  // }
  const handleExpenseChange = <K extends keyof ExpenseItem>(
    index: number,
    field: K,
    value: ExpenseItem[K]
  ) => {
    const dimensionfields = {};
    switch (field) {
      case "operationCenter": {
        const selectedDimention = findObjectFromArray(OC, "code", value);
        if (selectedDimention) {
          dimensionfields[
            `shortcutDimension${selectedDimention.globalDimensionNo}Code`
          ] = value;
        }
        break;
      }
      case "costCenter": {
        const selectedDimention = findObjectFromArray(
          DEPARTMENTS,
          "code",
          value
        );
        if (selectedDimention) {
          dimensionfields[
            `shortcutDimension${selectedDimention.globalDimensionNo}Code`
          ] = value;
        }
        break;
      }
      case "project": {
        const selectedDimention = findObjectFromArray(PROJECT, "code", value);
        if (selectedDimention) {
          dimensionfields[
            `shortcutDimension${selectedDimention.globalDimensionNo}Code`
          ] = value;
        }
        break;
      }
    }
    dispatcher({
      type: "CHANGE_EXPENSE_LINE",
      payload: {
        index,
        update: {
          [field]: value,
          ...dimensionfields,
        },
      },
    });
  };

  const handleFileChange = (index: number, file: File | null) => {
    console.log(index, file);
  };

  function handleSettingPaymentMethodType(
    property: keyof FormData,
    value: string
  ) {
    if (property !== "paymentMethod" || !value || value.trim() === "")
      return null;
    const type: string = findObjectFromArray(paymentMethods, "code", value)
      ?.type as string;
    getProfileValues(type);
  }

  const removeExpenseLine = async (index: number) => {
    const line = expenses[index];
    if (line && line.lineNo >= 0) {
      try {
        const deletedLine = await deleteResource('imprestLine', {
          data: {
            lineNo: line.lineNo,
            documentType: line.documentType,
            documentNo: line.documentNo,
          },
          primaryKey: ["lineNo", "documentType", "documentNo"]
        })

        if (deletedLine.error) {
          throw new Error(deletedLine.error.message)
        }

        Swal.fire("Success", "Expense line deleted", "success")
        await postResourceAction(line.documentNo)
      } catch (e: any) {
        Swal.fire("Error", e.message, "error")
      }

    } else {
      dispatcher({
        type: "REMOVE_EXPENSE_LINE",
        payload: {
          index,
        },
      });
    }
  };

  const addExpenseLine = () => {
    dispatcher({
      type: "ADD_NEW_ADVANCE_LINE",
      payload: {
        expenseCode: "",
        perdiemType: "",
        unitCost: NaN,
        description: "",
        Quantity: 1,
        missionType: "",
        missionCountry: "",
      },
    });
  };

  const handleNext = async () => {
    const strippedFormData = removeNullAndUndefinedFromObject(formData);
    const missingRequiredValuesBeforeNext = checkIfMissingRequiredProperty(
      strippedFormData,
      formData.status ? ["imprestType"] : ["imprestType", "currencyCode"]
    );
    if (
      !missingRequiredValuesBeforeNext ||
      missingRequiredValuesBeforeNext.missing
    ) {
      return Swal.fire(
        "Warning!",
        `Missing [${missingRequiredValuesBeforeNext.prop.join(
          " , "
        )}] which are required before adding lines!.`,
        "warning"
      );
    }
    fetchLineSetup();
    setCurrentStep(2);
  };

  const handlePrev = () => {
    setCurrentStep(1);
  };
  const postResourceAction = async (resourceCode: any) => {
    const response = await getResource("imprest", {
      params: {
        filters: {
          no: resourceCode,
        },
      },
    });
    if (response.error) {
      Swal.fire(
        "Error!",
        "Error retrieving the just created advance.",
        "error"
      );
      closeModalHandler();
      return;
    }
    dispatcher({
      type: "OPEN_EXISTING_ADVANCE",
      payload: response.value?.at(0),
    });
    dispatcher({
      type: "ADVANCE_CREATION_STATUSES",
      payload: {
        isNew: false,
        isEditing: response.value?.at(0).status === "Open",
        setForView: true,
      },
    });
    handlePrev();
  };


  const handleSubmit = async () => {
    try {
      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          loading: true,
          message: "Saving advance...",
        },
      });
      const pDate = new Date().toISOString();
      const presets: Record<string, any> = {
        documentType: "Imprest",
        postingDate: formatDate(pDate, "yyyy-MM-dd"),
        employeeNo: data.user?.profile?.no,
        requestedBy: data.user?.profile?.no,
        requestedByFor: data.user?.profile?.no,
      };

      const operationCenterDimention = findObjectFromArray(
        OC,
        "code",
        formData.operationCenter
      );
      const costCenterDimension = findObjectFromArray(
        DEPARTMENTS,
        "code",
        formData.costCenter
      );
      const projectDimension = findObjectFromArray(
        PROJECT,
        "code",
        formData.project
      );
      formData[constructDimension(operationCenterDimention)] =
        formData.operationCenter;
      formData[constructDimension(costCenterDimension)] = formData.costCenter;
      formData[constructDimension(projectDimension)] = formData.project;

      for (const [key, value] of Object.entries(data?.user.profile)) {
        if (
          key
            .toLocaleLowerCase()
            .includes("shortcutDimension".toLocaleLowerCase())
        ) {
          const preservedUpdates = [
            constructDimension(operationCenterDimention),
            constructDimension(costCenterDimension),
            constructDimension(projectDimension),
          ];
          if (!preservedUpdates.includes(key)) {
            formData[key] = value;
          }
        }
      }

      let savedLines = [];
      if (!expenses.length && (isEditing || ["Open"].includes(formData?.status))) {
        const res = await getResource("imprestLine", {
          params: {
            filters: {
              documentNo: formData?.no,
            },
          },
        });
        if (res.error) {
          Swal.fire(res.error.code, res.error.message, "error");
          return;
        }
        savedLines = res.value;
        dispatcher({
          type: "SET_EXISTING_ADVANCE_LINES",
          payload: res.value,
        });
      }
      if (!expenses.length && !savedLines.length) {
        loaderDispatcher({
          type: "PATCH_LOADING_STATE",
          payload: {
            loading: false,
            message: "",
          },
        });
        return Swal.fire(
          "Error!",
          "You must add at least one advance line to proceed!",
          "warning"
        );
      }
      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          message: "Preparing data...",
        },
      });
      const strippedPayLoad = removeNullAndUndefinedFromObject({
        ...formData,
        ...presets,
      });
      const knownSchema = removeObjectProps(strippedPayLoad, [
        "amountToPay",
        "amountToPayHeader",
        "operationCenter",
        "costCenter",
        "project",
        "totalAmount",
        "totalAmountLCY",
        "amountToPayLCY",
        "status",
        "createdAt",
      ]);
      const isMissingRequiredProp = checkIfMissingRequiredProperty(
        knownSchema,
        [
          "documentType",
          "imprestType",
          "postingDate",
          "employeeNo",
          "paymentMethod",
          "Purpose",
        ]
      );
      if (!isMissingRequiredProp) {
        loaderDispatcher({
          type: "PATCH_LOADING_STATE",
          payload: {
            loading: false,
            message: "",
          },
        });
        return Swal.fire("Validation Error!", `Not a valid payload`);
      }
      if (isMissingRequiredProp.missing) {
        loaderDispatcher({
          type: "PATCH_LOADING_STATE",
          payload: {
            loading: false,
            message: "",
          },
        });
        return Swal.fire(
          "Validation Error!",
          `Missing [${isMissingRequiredProp.prop.join(",")}] ${isMissingRequiredProp.prop.length > 1 ? "Properties" : "Property"
          }`
        );
      }
      const lineValidation = handleLineValidation();
      if (!lineValidation)
        return Swal.fire("Error.", "Lines could not be validated");
      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          message: "Submitting...",
        },
      });
      let res: RequestResponse = {};
      if (knownSchema.currencyCode === "KES" || knownSchema.currencyCode === "Kenya Shillings") {
        knownSchema.currencyCode = " ";
      }
      if (isEditing || formData?.status === "Open") {
        const {
          currencyCode,
          imprestType,
          no,
          documentType,
          Purpose,
          phoneNo,
          paymentMethod,
          shortcutDimension1Code,
          shortcutDimension2Code,
          shortcutDimension4Code,
          cashCollectionDate
        } = knownSchema;
        res = await putResource("imprest", {
          primaryKey: ["no", "documentType"],
          data: {
            currencyCode,
            imprestType,
            no,
            documentType,
            Purpose,
            phoneNo,
            paymentMethod,
            shortcutDimension1Code,
            shortcutDimension2Code,
            shortcutDimension4Code,
            cashCollectionDate
          },
        });
      } else {
        res = await createResource("imprest", {
          data: knownSchema,
        });
      }
      if (res.error) {
        loaderDispatcher({
          type: "PATCH_LOADING_STATE",
          payload: {
            loading: false,
            message: "",
          },
        });
        return Swal.fire(res.error.code, res.error.message, "error");
      }
      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          message: "Submitting advance lines...",
        },
      });
      await handleSubmittingAdvanceLine(lineValidation, res as FormData);

      await handleSendForApproval(res?.no);
      // Swal.fire(
      //   "Success",
      //   `${res.imprestType} advance was ${isEditing ? "updated" : "created"
      //   } successfully!`,
      //   "success"
      // ).then(async (result) => {
      //   if (result.isConfirmed) {
      //     loaderDispatcher({
      //       type: "PATCH_LOADING_STATE",
      //       payload: {
      //         message: "Just a second...",
      //       },
      //     });
      //     await handleSendForApproval(res?.no);
      //     // await postResourceAction(res?.no);
      //   }
      // });
    } catch (error: any) {
      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          loading: false,
          message: "",
        },
      });
      Swal.fire("Error!", error.message, "error");
    } finally {
      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          loading: false,
          message: "",
        },
      });
    }
  };

  function handleLineValidation(): ValidateLine | undefined {
    try {
      const expenseRequestOption: batchRequestOptions[] = [];
      const patchBatchRequestOptions = [];
      expenses.forEach((expense: ExpenseItem, index: number) => {
        const operationCenterDimention = findObjectFromArray(
          OC,
          "code",
          expense.operationCenter
        );
        const costCenterDimension = findObjectFromArray(
          DEPARTMENTS,
          "code",
          expense.costCenter
        );
        const projectDimension = findObjectFromArray(
          PROJECT,
          "code",
          expense.project
        );
        const glAccount = findObjectFromArray(
          expenseCodes,
          "code",
          expense.expenseCode
        );
        if (safeTypechecker(glAccount) !== "Object")
          throw new Error(`line ${index + 1} is invalid!`);
        expense[constructDimension(operationCenterDimention)] =
          expense.operationCenter;
        expense[constructDimension(costCenterDimension)] = expense.costCenter;
        expense[constructDimension(projectDimension)] = expense.project;
        expense.description = glAccount.description as string;
        const linePayload = {
          ...expense,
          Quantity: expense.Quantity
            ? parseInt(expense.Quantity.toString())
            : 1,
          documentType: "Imprest",
        };
        for (const [key, value] of Object.entries(data?.user.profile)) {
          if (
            key
              .toLocaleLowerCase()
              .includes("shortcutDimension".toLocaleLowerCase())
          ) {
            const preservedUpdates = [
              constructDimension(operationCenterDimention),
              constructDimension(costCenterDimension),
              constructDimension(projectDimension),
            ];
            if (!preservedUpdates.includes(key)) {
              linePayload[key] = value;
            }
          }
        }
        const strippedLinePayload =
          removeNullAndUndefinedFromObject(linePayload);
        const validSchema = removeObjectProps(strippedLinePayload, [
          "operationCenter",
          "costCenter",
          "project",
          "amountToPay",
          "balance",
          "accountedAmount",
          "budgetMTD",
          "budgetYTD",
          "Surrender",
          "Purchase",
          "DimensionSetID",
          "isCashBack",
          "currencyCode",
        ]);
        const validateRequiredProps = checkIfMissingRequiredProperty(
          validSchema,
          ["documentType", "expenseCode", "unitCost", "Quantity"]
        );
        if (!validateRequiredProps)
          throw new Error(`Line ${index + 1} could noe be validated`);
        if (validateRequiredProps.missing) {
          throw new Error(
            `Line ${index + 1} is missing ${validateRequiredProps.prop.join(
              ","
            )} properties`
          );
        }
        if (
          (isEditing || formData?.status === "Open") &&
          validSchema?.lineNo >= 0
        ) {
          const { documentNo, documentType, lineNo, expenseCode, missionType, missionCountry, Quantity, perdiemType } = validSchema;
          patchBatchRequestOptions.push(
            patchResource("imprestLine", {
              primaryKey: ["documentNo", "documentType", "lineNo"],
              data: { documentNo, documentType, lineNo, expenseCode, ...(formData.imprestType === "TRAVEL" && { perdiemType, missionType, missionCountry }), Quantity },
            })
          );
        } else {
          expenseRequestOption.push({
            method: "POST",
            endpoint: "imprestLine",
            data: validSchema,
          } satisfies batchRequestOptions);
        }
      });
      return { expenseRequestOption, patchBatchRequestOptions };
    } catch (error: any) {
      throw new Error(`Error when validating advance lines. ${error.message}`);
    }
  }
  async function handleSubmittingAdvanceLine(
    validatedLine: ValidateLine,
    header: FormData
  ) {
    try {
      if (safeTypechecker(header) !== "Object" || !Object.keys(header).length) {
        throw new Error("We ran into an error!, Try again later!");
      }
      const defaults = {
        documentNo: header.no,
      };
      const res: RequestResponse = {};
      const { expenseRequestOption, patchBatchRequestOptions } = validatedLine;
      const batchRequestOption: batchRequestOptions[] = [];
      if (expenseRequestOption.length) {
        expenseRequestOption.forEach(
          (option: batchRequestOptions, index: number) => {
            option.data = {
              ...option.data,
              ...defaults,
            };
            const validateRequiredProps = checkIfMissingRequiredProperty(
              option.data,
              [
                "documentNo",
                "documentType",
                "expenseCode",
                "unitCost",
                "Quantity",
              ]
            );
            if (!validateRequiredProps)
              throw new Error(`Line ${index + 1} could noe be validated`);
            if (validateRequiredProps.missing) {
              throw new Error(
                `Line ${index + 1} is missing ${validateRequiredProps.prop.join(
                  ","
                )} properties`
              );
            }
            batchRequestOption.push(option);
          }
        );
      }

      const addedLines = expenses.length;
      const lineCaption = addedLines > 1 ? "lines" : "line";
      if (!isEditing || !formData?.status) {
        if (batchRequestOption.length) {
          if (batchRequestOption.length !== expenses.length)
            Swal.fire(
              "Alert!",
              `${addedLines > 1 ? "Some" : "The"
              } advance ${lineCaption} will not be submitted due to errors`,
              "info"
            );
          const res: BatchRequestResponse = await batchRequest({
            batch: batchRequestOption,
          });
          if (res.error) {
            throw new Error(res.error.message);
          } else {
            let failedLines = 0;
            for (const [, value] of Object.entries(res)) {
              if (value.error) {
                failedLines++;
              }
            }
            if (failedLines) {
              throw new Error(
                `${failedLines} ${failedLines > 1 ? "lines" : "line"
                } did not save!`
              );
            }
          }
        } else {
          throw new Error(
            `The advance ${lineCaption} you added had errors and did not submit!. Navigate to your advances list and locate advance with SN #${header.no} and update lines!`
          );
        }
      } else {
        Promise.all([
          batchRequest({
            batch: batchRequestOption,
          }),
          Promise.all(patchBatchRequestOptions),
        ])
          .then((response) => {
            response.flat(Infinity).forEach((result: Record<string, any>) => {
              if (result?.imprestLine) {
                if (result["imprestLine"]?.error) {
                  res.error = result["imprestLine"]?.error;
                }
              }
              if (result.error) {
                res.error = result.error;
              }
            });
          })
          .catch((error: any) => {
            throw error;
          });
        if (res.error) {
          throw new Error(`${res.error.code}. ${res.error.message}`);
        }
      }
    } catch (error) {
      throw new Error(error.message);
    }
  }
  const handleSendForApproval = async (no: string) => {
    try {
      if (no) {
        const response = await codeUnit("SendAdvanceForApproval", {
          data: {
            docNo: no,
          },
        });
        if (response.error) {
          return Swal.fire(
            response.error.code,
            response.error.message,
            "error"
          );
        }
        Swal.fire(
          "Success",
          `${formData.imprestType} advance successfully sent for approval`,
          "success"
        ).then(async (result) => {
          if (result.isConfirmed) {
            // await postResourceAction(no);
            closeModalHandler();
          }
        });
      }
    } catch (error: any) {
      Swal.fire("Error", error.message, "error");
    } finally {
      closeModalHandler();
    }
  };

  const handleCancelApprovalRequest = async () => {
    try {
      if (formData.no) {
        const response = await codeUnit("CancelAdvanceApprovalRequest", {
          data: {
            docNo: formData.no,
          },
        });
        if (response.error) {
          return Swal.fire(
            response.error.code,
            response.error.message,
            "error"
          );
        }
        Swal.fire(
          "Success",
          `${formData.imprestType} advance approval request successfully cancelled`,
          "success"
        ).then(async (result) => {
          if (result.isConfirmed) {
            await postResourceAction(formData.no);
          }
        });
      }
    } catch (error: any) {
      Swal.fire("Error", error.message, "error");
    }
  };
  const handleSettlementButton = (intent: string) => {
    closeModalHandler()
    openSettlementModalFactory(formData, intent);
  };
  const getConditionButtons = (condtion: any) => {
    const conditionalButtons = {
      default: [
        {
          id: "klkfrtrsjro",
          action: async () => await handleNext(),
          label: "View Expense(s)",
          icon: <ArrowDown size={16} />,
          classes:
            "btn btn-primary d-flex align-items-center gap-2 fw-semibold",
          stepOne: true,
          stepTwo: false,
        },
      ],
      isNew: [
        {
          id: "ewrtyujhht",
          action: async () => await handleNext(),
          label: "Add Expense(s)",
          icon: <ArrowDown size={16} />,
          classes:
            "btn btn-primary d-flex align-items-center gap-2 fw-semibold",
          stepOne: true,
          stepTwo: false,
        },
        {
          id: "fghgjgttuyutr",
          action: async () => await handleSubmit(),
          label: "Submit Advance",
          icon: <Check size={16} />,
          classes: "btn btn-success  d-flex align-items-center gap-2",
          stepOne: false,
          stepTwo: true,
        },
      ],
      Open: [
        {
          id: "ggjifojoiejfefocnnei",
          action: async () => await handleSubmit(),
          label: "Update and Submit for Approval",
          classes:
            "btn btn-outline-primary d-flex align-items-center gap-2 fw-semibold",
          icon: <RefreshCw size={16} />,
          stepOne: true,
          stepTwo: true,
        },
        // {
        //   id: 'rsgrthpokpoktr',
        //   action: async () => handleSendForApproval(),
        //   label: 'Send For Approval',
        //   classes: 'btn btn-info d-flex align-items-center gap-2 fw-semibold',
        //   icon: <ArrowRightCircle size={16} />,
        //   stepOne: true,
        //   stepTwo: true,
        // },
        {
          id: "hoiyhjtoigjfoieje",
          action: async () => await handleNext(),
          label: "View Expense(s)",
          icon: <ArrowDown size={16} />,
          classes:
            "btn btn-primary d-flex align-items-center gap-2 fw-semibold",
          stepOne: true,
          stepTwo: false,
        },
      ],
      Rejected: [
        {
          id: "ggjifojoiejfefocnnei",
          action: async () => handleSettlementButton("re-open-rejected-imprest-document"),
          label: "Reopen",
          classes:
            "btn btn-outline-primary d-flex align-items-center gap-2 fw-semibold",
          icon: <Repeat size={16} />,
          stepOne: true,
          stepTwo: true,
        },
        // {
        //   id: 'rsgrthpokpoktr',
        //   action: async () => handleSendForApproval(),
        //   label: 'Send For Approval',
        //   classes: 'btn btn-info d-flex align-items-center gap-2 fw-semibold',
        //   icon: <ArrowRightCircle size={16} />,
        //   stepOne: true,
        //   stepTwo: true,
        // },
        {
          id: "hoiyhjtoigjfoieje",
          action: async () => await handleNext(),
          label: "View Expense(s)",
          icon: <ArrowDown size={16} />,
          classes:
            "btn btn-primary d-flex align-items-center gap-2 fw-semibold",
          stepOne: true,
          stepTwo: false,
        },
      ],
      "Pending Approval": [
        {
          id: "poeirtorwfnviwireu",
          action: async () => await handleCancelApprovalRequest(),
          label: "Cancel Approval Request",
          icon: <XCircle size={16} />,
          classes:
            "btn btn-outline-danger d-flex align-items-center gap-2 fw-semibold",
          stepOne: true,
          stepTwo: true,
        },
        {
          id: "qsfrgjorijioji",
          action: async () => await handleNext(),
          label: "View Expense(s)",
          icon: <ArrowDown size={16} />,
          classes:
            "btn btn-primary d-flex align-items-center gap-2 fw-semibold",
          stepOne: true,
          stepTwo: false,
        },
      ],
      Issued: [
        {
          id: "yiourwivenunnuw",
          action: () => handleSettlementButton("isSettlement"),
          label: "Settle Advance",
          icon: <Undo2 size={16} />,
          classes: "btn btn-outline-warning d-flex align-items-center gap-2",
          stepOne: true,
          stepTwo: true,
        },
        {
          id: "iutieorvtrutnriewh",
          action: async () => await handleNext(),
          label: "View Expense(s)",
          icon: <ArrowDown size={16} />,
          classes:
            "btn btn-primary d-flex align-items-center gap-2 fw-semibold",
          stepOne: true,
          stepTwo: false,
        },
      ],
    };
    return conditionalButtons[condtion];
  };

  async function getProfileValues(paymentMethodType: string) {
    if (!paymentMethodType) return null;
    switch (paymentMethodType) {
      case "Mpesa": {
        updateMobileMoneyFields();
        updateEmployeeBank(true);
        updateCashFields(true);

        break;
      }
      case "Cheques":
      case "Bank_x0020_Transfer": {
        if (data.user?.profile?.type !== "Employee") return;
        await Promise.allSettled([
          await fetchSetups(["banks"]),
        ]);
        updateEmployeeBank(false, formData.currencyCode);
        updateMobileMoneyFields(true);
        updateCashFields(true);
        break;
      }
      case "Cash": {
        updateMobileMoneyFields(true);
        updateEmployeeBank(true);
        break;
      }
    }
  }

  const getBankBranches = async (bank: string) => {
    if (
      safeTypechecker(bank) !== "String" ||
      bank === "undefined" ||
      bank === "null"
    )
      return null;
    await fetchSetups(
      [
        {
          bankBranches: {
            filters: {
              mainBank: bank,
            },
          },
        },
      ],
      true
    );
  };
  function updateMobileMoneyFields(clear: boolean = false) {
    if (clear) {
      handleFormChange("phoneNo", "");
      handleFormChange("idPassportNumber", "");
    } else {
      handleFormChange(
        "phoneNo",
        isEditing ? formData.phoneNo : String(data.user?.profile?.phoneNo)
      );
      handleFormChange(
        "idPassportNumber",
        String(
          isEditing
            ? formData.idPassportNumber
            : data.user?.profile?.identificationDocumentNo
        )
      );
      handleFormChange(
        "currencyCode",
        "KES"
      );
    }
  }
  function updateEmployeeBank(clear: boolean = false, currency = 'KES') {
    if (clear) {
      handleFormChange("accountNo", "");
      handleFormChange("collectingAccountName", "");
      handleFormChange("bankCode", "");
      handleFormChange("bankBranchCode", "");
      handleFormChange("swiftCode", "");
    } else {
      let bankDetails;
      if (currency === 'KES' || currency === "Kenya Shillings") {
        bankDetails = employeeBanks.find((b: Record<string, any>) => {
          return !b.currency;
        });
      } else {
        bankDetails = employeeBanks.find((b: Record<string, any>) => {
          return b.currency.includes(currency);
        });
      }
      if (bankDetails && Object.keys(bankDetails).length) {
        handleFormChange(
          "accountNo",
          String(isEditing ? formData.bankCode : bankDetails.accountNo)
        );
        handleFormChange(
          "collectingAccountName",
          String(isEditing ? formData.collectingAccountName : bankDetails.name)
        );
        handleFormChange(
          "bankCode",
          String(isEditing ? formData.bankCode : bankDetails.bankCode)
        );
        handleFormChange(
          "bankBranchCode",
          String(isEditing ? formData.bankBranchCode : bankDetails.bankBranch)
        );
        handleFormChange(
          "swiftCode",
          String(isEditing ? formData.swiftCode : bankDetails.swiftCode)
        );
      } else {
        handleFormChange("accountNo", "");
        handleFormChange("collectingAccountName", "");
        handleFormChange("bankCode", "");
        handleFormChange("bankBranchCode", "");
        handleFormChange("swiftCode", "");
      }
    }
  }

  function updateCashFields(clear: boolean = false) {
    if (clear) {
      handleFormChange("cashCollectionDate", "");
      handleFormChange("cashHours", "");
    }
  }

  // const searchParams = useSearchParams();
  // const selectedAdvanceType = searchParams?.get("type");
  //
  // // useEffect(() => {
  //   let imprestType = "";
  //   for (const type of assumedImprestTypes) {
  //     imprestType = suggestImprestType(type, selectedAdvanceType)
  //     if (imprestType) break;
  //   }
  //
  //   console.log('imprestType', imprestType)
  //
  //   dispatcher({
  //     type: "CHANGE_ADVANCE_FORMDATA_FIELD",
  //     payload: {
  //       imprestType: "OPERATION",
  //       Purpose: "",
  //       amountToPayHeader: null,
  //       currencyCode: "KES",
  //       paymentMethod: "",
  //       cashCollectionDate: "",
  //       cashHours: "",
  //       idPassportNumber: "",
  //       accountNo: "",
  //       bankNo: "",
  //       branch: "",
  //       swiftCode: "",
  //       phoneNo: "",
  //       accountName: "",
  //       no: "",
  //       imprestStatus: "",
  //       status: "",
  //       operationCenter: "",
  //       costCenter: "",
  //       project: "",
  //     },
  //   })
  // }, [dispatcher, selectedAdvanceType]);

  return (
    <div className="container-fluid d-flex flex-column">
      <div className="row flex-grow-1 gx-1">
        <div className="col-md-9">
          {currentStep === 1 ? (
            <OperationalHeaderStep
              formData={formData}
              onFormChange={handleFormChange}
              buttonsArray={getConditionButtons}
            />
          ) : (
            <OperationalLineStep
              expenses={expenses}
              onExpenseChange={handleExpenseChange}
              onFileChange={handleFileChange}
              onRemoveExpense={removeExpenseLine}
              onAddExpense={addExpenseLine}
              onCancel={handlePrev}
              currency={formData?.currencyCode}
              buttonsArray={getConditionButtons}
              advanceTpe={formData.imprestType}
            />
          )}
        </div>
        <div className="col-md-3">
          <VerticalProgressCard
            advance={
              isValidStatus(formData.status)
                ? { ...(formData as any), status: formData.status }
                : null
            }
          />
        </div>
      </div>
      <div className="d-flex justify-content-center align-items-center gap-2">
        {[1, 2].map((step) => (
          <div
            key={step}
            className={`rounded-circle ${currentStep === step ? "bg-danger" : "bg-secondary"
              }`}
            style={{
              width: "10px",
              height: "10px",
              opacity: currentStep === step ? 1 : 0.5,
              transition: "all 0.3s ease",
            }}
          ></div>
        ))}
      </div>
    </div>
  );
}
