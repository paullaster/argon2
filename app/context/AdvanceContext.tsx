'use client';

import { createContext, useReducer, useContext, ReactNode, useCallback, useMemo } from "react";
import { ReducerFunctionActionType } from "../types/global";
import { RequestOptions, RequestResponse } from "../types/options";
import { ENDPOINTMAP } from "../utils/endpointMap";
import { getResource } from "../lib/api/http";
import Swal from "sweetalert2";
import { AdvanceCount, AdvanceType, ExpenseItem, FormData, Advance } from "../types/advance";
import { useMySetups } from "./SetupContext";
import { useSession } from "next-auth/react";
import { usePageLoader } from "./PageLoaderContext";
import { useSearchParams } from "next/navigation";

const initialState = {
    advanceData: [] satisfies Advance[],
    filteredAdvance: [] satisfies Advance[],
    advanceTypes: [
        {
            title: 'Salary Advance',
            key: 'Salary',
            route: 'advances',
            disabled: false,
            query: 'salary',
        },
        {
            title: 'Operational Advance',
            key: 'Other',
            route: 'otherAdvances',
            disabled: false,
            query: "OPERATIONAL ADVANCE",
        },
        {
            title: 'Travel Advance',
            key: 'Other',
            route: 'otherAdvances',
            disabled: false,
            query: "TRAVEL",
        },
    ] satisfies AdvanceType[],
    formData: {
        documentType: "",
        imprestType: "",
        Purpose: "",
        amountToPayHeader: null,
        currencyCode: "KES",
        paymentMethod: "",
        cashCollectionDate: "",
        cashHours: "",
        idPassportNumber: "",
        accountNo: "",
        bankCode: "",
        bankBranchCode: "",
        swiftCode: "",
        phoneNo: "",
        collectingAccountName: "",
        no: "",
        imprestStatus: "",
        status: "",
        relatedDocNo: "",
        operationCenter: "",
        costCenter: "",
        project: "",
    } satisfies FormData,
    expenses: [] as ExpenseItem[],
    advanceCounts: {
        open: 0,
        pending: 0,
        released: 0,
        total: 0
    } satisfies AdvanceCount,
    isNew: false satisfies boolean,
    isEditing: false satisfies boolean,
    setForView: false satisfies boolean,
    showAdvannceSettlementForm: false satisfies boolean,
    showAdvanceAccountedLineDetailsModal: false satisfies boolean,
    advanceLineSelectedForAccounting: {} as Record<string, any>,
    accountedLines: [] as Record<string, any>[],
    selectedAdvanceLineForView: {} as Record<string, any>,
    selectedAdvanceLineForViewAccountingDetails: [] as Record<string, any>[],
    showAssociatedTravelRequestControl: false satisfies boolean,
    actions: {
        /* eslint-disable @typescript-eslint/no-unused-vars */
        fetchAdvanceTypes: (endpoints: ENDPOINTMAP, options: RequestOptions): Promise<RequestResponse> => {
            return Promise.resolve({ success: false })
        },
        /* eslint-disable @typescript-eslint/no-unused-vars */
        dispatcher: (options: ReducerFunctionActionType): void => { },
        /* eslint-disable @typescript-eslint/no-unused-vars */
        handleFetchingSetup: (): Promise<void> => { return Promise.resolve() },
        /* eslint-disable @typescript-eslint/no-unused-vars */
        fetchLineSetup: (): Promise<void> => { return Promise.resolve() },
        fetchImprestsPendingSettlement: (): Promise<void> => { return Promise.resolve() },
        fetchAdvances: (): Promise<void> => { return Promise.resolve() },
        /* eslint-disable @typescript-eslint/no-unused-vars */
        fetchAdvanceLines: (no: string, isSettled = false): Promise<void> => { return Promise.resolve() },
        /* eslint-disable @typescript-eslint/no-unused-vars */
        triggerImprestModal: (DEFAULT_FORMDATE: FormData): Promise<void> => { return Promise.resolve() },
    }
}
export type AdvanceState = typeof initialState;

function AdvanceReducer(state: AdvanceState, action: ReducerFunctionActionType) {
    switch (action.type) {
        case 'SET_ADVANCE_FILTERS': {
            return {
                ...state,
                filteredAdvance: action.payload,
            }
        }
        case 'UPDATE_ADVANCE_TYPES': {
            return {
                ...state,
                advanceTypes: [
                    {
                        code: "SALARY",
                        documentType: "SALARY",
                        description: "Salary Advance"
                    },
                    ...action.payload
                ]
            }
        }
        case 'CHANGE_ADVANCE_FORMDATA_FIELD': {
            return {
                ...state,
                formData: {
                    ...state.formData,
                    ...action.payload,
                },
            }
        }
        case 'OPEN_EXISTING_ADVANCE': {
            return {
                ...state,
                formData: action.payload,
            }
        }
        case 'SET_EXISTING_ADVANCE_LINES': {
            return {
                ...state,
                expenses: action.payload,
            }
        }
        case 'ADD_NEW_ADVANCE_LINE': {
            return {
                ...state,
                expenses: [
                    ...state.expenses,
                    action.payload,
                ],
            }
        }
        case 'CHANGE_EXPENSE_LINE': {
            const draftExpenses = state.expenses;
            draftExpenses[action.payload.index] = {
                ...draftExpenses[action.payload.index],
                ...action.payload.update,
            }
            return {
                ...state,
                expenses: draftExpenses,
            }
        }
        case 'REMOVE_EXPENSE_LINE': {
            const expenseDraft = [...state.expenses];
            expenseDraft.splice(action.payload.index, 1);
            return {
                ...state,
                expenses: expenseDraft,
            }
        }
        case 'ADVANCE_CREATION_STATUSES': {
            return {
                ...state,
                ...action.payload,
            }
        }

        case 'SET_ADVANCES_COUNTS': {
            return {
                ...state,
                advanceCounts: action.payload,
            }
        }
        case 'SET_SETTLEMENT_MODAL': {
            return {
                ...state,
                showAdvannceSettlementForm: action.payload
            }
        }
        case 'SET_ADVANCE_LINE_SELECTED_FOR_ACCOUNTING': {
            return {
                ...state,
                advanceLineSelectedForAccounting: action.payload
            }
        }
        case 'SET_DETAILED_ACCOUNTING_LINES': {
            return {
                ...state,
                accountedLines: action.payload,
            }
        }
        case 'SET_ADVANCE_ACCOUNTED_LINE_DETAILS_MODAL': {
            return {
                ...state,
                showAdvanceAccountedLineDetailsModal: action.payload,
            }
        }
        case 'SET_SELECTED_ADVANCE_LINE_TO_VIEW_SETTLEMENT_DETAILS': {
            return {
                ...state,
                selectedAdvanceLineForView: action.payload,
            }
        }
        case 'SET_ACCOUNTING_LINES_FOR_SELECTED_ADVANCE_LINE_TO_VIEW_SETTLEMENT_DETAILS': {
            return {
                ...state,
                selectedAdvanceLineForViewAccountingDetails: action.payload,
            }
        }
        case 'SET_SHOW_ASSOCIATED_TRAVEL_REQUEST_CONTROL': {
            return {
                ...state,
                showAssociatedTravelRequestControl: action.payload,
            }
        }
        case 'PATCH_ADVANCE_TYPES_DISABLE_STATUS': {
            return {
                ...state,
                advanceTypes: action.payload
            }
        }
        case 'SET_ADVANCEDATA': {
            return {
                ...state,
                advanceData: action.payload,
            }
        }
    }
}

const AdvanceContext = createContext<AdvanceState | undefined>(undefined);


export const AdvanceContextProvider = ({ children }: { children: ReactNode }) => {
    const { fetchSetups, OC, DEPARTMENTS, PROJECT, cashHours } = useMySetups();
    const [advance, dispatcher] = useReducer(AdvanceReducer, initialState);
    const { data: session } = useSession();
    const { actions } = usePageLoader();
    const searchParam = useSearchParams();
    const { dispatcher: dispatchLoader } = actions;

    const fetchAdvanceTypes = useCallback(
        async (endpoint: ENDPOINTMAP, options: RequestOptions) => {
            const controller = new AbortController();
            try {
                const res = await getResource(endpoint, {
                    ...options,
                    headers: {
                        signal: controller.signal
                    }
                });
                if (res.error) {
                    Swal.fire('Error!', 'Error fetching advance types!', 'error');
                    return;
                }
                if (Array.isArray(res.value)) {
                    dispatcher({
                        type: 'UPDATE_ADVANCE_TYPES',
                        payload: res.value
                    });
                } else {
                    Swal.fire('Error!', 'Invalid advance types data!', 'error');
                }
            } catch (error) {
                if (error.name !== 'AbortError') {
                    Swal.fire('Error!', 'Request failed!', 'error');
                }
            }
            return () => controller.abort();
        },
        []
    );

    const dispatcherCaller = useCallback((option: ReducerFunctionActionType) => {
        dispatcher(option);
    }, []);

    const handleFetchingSetup = useCallback(async () => {
        dispatchLoader({
            type: 'PATCH_LOADING_STATE',
            payload: {
                loading: true,
                message: "",
            },
        });
        await fetchSetups([
            'missionTypes',
            'countries',
            'dimensions',
            'currencies',
            'cashHours',
            {
                paymentMethods: {
                    filters: {
                        isImprest: true,
                    }
                }
            },
            {
                imprestTypes: {
                    filters: {
                        documentType: "Imprest"
                    }
                }
            },
            {
                employeeBanks: {
                    filters: {
                        employee: session.user?.profile?.no,
                    },
                },
            },
        ], true);
        dispatchLoader({
            type: 'PATCH_LOADING_STATE',
            payload: {
                loading: false,
                message: "",
            },
        });
    }, [fetchSetups]);
    const fetchLineSetup = useCallback(async () => {
        Promise.all([
            fetchSetups([
                {
                    dimensions: {
                        $filter: `dimensionCode eq 'DEPARTMENTS' or dimensionCode eq 'PROJECT' or dimensionCode eq 'OC'`
                    }
                }
            ], true),
            fetchSetups([
                {
                    expenseCodes: {
                        filters: {
                            imprestType: advance.formData?.imprestType
                        }
                    }
                }
            ], true),
        ])
    }, [advance.formData, fetchSetups]);
    const fetchImprestsPendingSettlement = useCallback(async () => {
        const imprestTypes = await getResource(`imprestTypes`, {});
        if (imprestTypes.value) {
            const operational = imprestTypes.value.find((type) => {
                return type.code.toLowerCase().includes('opration');
            });
            const travel = imprestTypes.value.find((type) => {
                return type.code.toLowerCase().includes('travel');
            });
            const advanceTypes = [
                {
                    title: 'Salary Advance',
                    key: 'Salary',
                    route: 'advances',
                    disabled: false,
                    query: 'salary',
                },
                {
                    title: 'Operational Advance',
                    key: 'Other',
                    route: 'otherAdvances',
                    disabled: false,
                    query: operational.code,
                },
                {
                    title: 'Travel Advance',
                    key: 'Other',
                    route: 'otherAdvances',
                    disabled: false,
                    query: travel.code,
                },
            ];
            dispatcher({
                type: 'PATCH_ADVANCE_TYPES_DISABLE_STATUS',
                payload: advanceTypes
            });
            // for (const assumed of ['opration', 'travel']) {
            //     imprestTypes.value.find((type) => {
            //         return type.code.toLowerCase().includes(assumed.toLowerCase());
            //     })
            // }
        }
    }, []);
    const fetchAdvances = useCallback(async () => {
        const employeeNo = session?.user?.profile?.no;
        if (!employeeNo) return;
        dispatchLoader({
            type: 'PATCH_LOADING_STATE',
            payload: {
                loading: true,
                message: '',
            }
        });

        try {
            const q = searchParam.get('query');
            const res = await getResource('imprest', {
                params: {
                    filters: {
                        employeeNo,
                        imprestType: q,
                    },
                    '$orderby': 'no desc',
                }
            });
            if (res.error) {
                return Swal.fire(res.error.code, res.error.message, 'error');
            }
            dispatcher({
                type: 'SET_ADVANCEDATA',
                payload: res.value.reverse(),
            });
            dispatcher({
                type: 'SET_ADVANCE_FILTERS',
                payload: Object.groupBy(res.value.reverse(), ({ imprestType }) => imprestType),
            });
        } catch (err: any) {
            Swal.fire('Error!', err.message, 'error');
        } finally {
            dispatchLoader({
                type: 'PATCH_LOADING_STATE',
                payload: {
                    loading: false,
                    message: '',
                }
            });
        }
    }, [session, dispatchLoader]);
    const fetchAdvanceLines = useCallback(async (no, isSettlment = false) => {
        const fetchLines = async () => {
            const res = await getResource('imprestLine', {
                params: {
                    filters: {
                        documentNo: no,
                        ...(isSettlment && { Surrender: true }),
                    },
                },
            });
            if (res.error) {
                return Swal.fire(res.error.code, res.error.message, 'error');
            }
            dispatcher(
                {
                    type: 'SET_EXISTING_ADVANCE_LINES',
                    payload: res.value,
                },
            );
        }
        await Promise.all([
            fetchLineSetup(),
            fetchLines(),
        ]);
    }, [dispatcher, fetchLineSetup]);
    const triggerImprestModal = useCallback(async (DEFAULT_FORM_DATA: FormData) => {
        dispatchLoader({
            type: 'PATCH_LOADING_STATE',
            payload: {
                loading: true,
                message: "",
            },
        });
        await fetchLineSetup();
        const updatedFormData = {
            ...DEFAULT_FORM_DATA,
            operationCenter:
                session?.user?.profile?.[
                `shortcutDimension${OC?.[0]?.["globalDimensionNo"]}Code`
                ],
            costCenter:
                session?.user?.profile?.[
                `shortcutDimension${DEPARTMENTS?.[0]?.["globalDimensionNo"]}Code`
                ],
            project:
                session?.user?.profile?.[
                `shortcutDimension${PROJECT?.[0]?.["globalDimensionNo"]}Code`
                ],
            [`shortcutDimension${OC?.[0]?.["globalDimensionNo"]}Code`]:
                session?.user?.profile?.[
                `shortcutDimension${OC?.[0]?.["globalDimensionNo"]}Code`
                ],
            [`shortcutDimension${DEPARTMENTS?.[0]?.["globalDimensionNo"]}Code`]:
                session?.user?.profile?.[
                `shortcutDimension${DEPARTMENTS?.[0]?.["globalDimensionNo"]}Code`
                ],
            [`shortcutDimension${PROJECT?.[0]?.["globalDimensionNo"]}Code`]:
                session?.user?.profile?.[
                `shortcutDimension${PROJECT?.[0]?.["globalDimensionNo"]}Code`
                ],
        };
        dispatcher({ type: "OPEN_EXISTING_ADVANCE", payload: updatedFormData });
        dispatcher({
            type: "ADVANCE_CREATION_STATUSES",
            payload: { isNew: true, isEditing: false, setForView: false },
        });
        dispatchLoader({
            type: 'PATCH_LOADING_STATE',
            payload: {
                loading: false,
                message: "",
            },
        });
    }, [handleFetchingSetup, fetchLineSetup, fetchLineSetup]);
    const contextValue = useMemo(() => ({

        ...advance,
        actions: {
            ...advance.actions,
            handleFetchingSetup,
            fetchLineSetup,
            dispatcher: dispatcherCaller,
            fetchAdvanceTypes,
            fetchImprestsPendingSettlement,
            fetchAdvances,
            fetchAdvanceLines,
            triggerImprestModal,
        }
    }), [advance, fetchAdvanceTypes, dispatcherCaller, handleFetchingSetup, fetchLineSetup, fetchImprestsPendingSettlement, fetchAdvances, fetchAdvanceLines, triggerImprestModal]);

    return (
        <AdvanceContext.Provider value={contextValue} >
            {children}
        </AdvanceContext.Provider >
    )
}

export const useAdvance = () => {
    const ctx = useContext(AdvanceContext);
    if (!ctx) {
        throw new Error("useAdvance must be used within AdvanceContextProvider");
    }
    return ctx;
}
