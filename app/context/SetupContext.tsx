"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  ReactNode,
} from "react";
import { toast } from "react-toastify";
import type { ENDPOINTMAP } from "../utils/endpointMap";
import { EndpointOptions } from "../types/global";
import { BillingItem } from "@/app/types/requisition";

const state = {
  imprestTypes: [],
  DEPARTMENTS: [],
  OC: [],
  PROJECT: [],
  travelRequests: [],
  COUNTRY: [],
  currencies: [],
  globalCurrencies: [],
  dimensions: [],
  expenseCodes: [],
  projects: [],
  projectActivities: [],
  modesOfTransport: [],
  unitsOfMeasure: [],
  dimensionSpeedKeys: [],
  paymentMethods: [],
  banks: [],
  bankBranches: [],
  requisitionDimensions: [],
  billingItems: [] as BillingItem[],
  locations: [],
  employees: [],
  employeeBanks: [],
  payrollPeriods: [],
  purposeOfTravel: [],
  countries: [],
  cities: [],
  modeOfTransport: [],
  perDiemAllotments: [],
  genders: [],
  profileTitles: [],
  userProfiles: [],
  missionTypes: [],
};

type MySetupsState = typeof state;

const initialState: MySetupsState = { ...state };

type Action =
  | { type: "PATCH"; payload: Partial<MySetupsState> }
  | { type: "RESET" };

function reducer(state: MySetupsState, action: Action): MySetupsState {
  switch (action.type) {
    case "PATCH": {
      const payload = { ...action.payload };
      if (payload.dimensions) {
        payload.PROJECT = payload.dimensions.filter(
          (d) => d.dimensionCode === "PROJECT"
        );
        payload.DEPARTMENTS = payload.dimensions.filter(
          (d) => d.dimensionCode === "DEPARTMENTS"
        );
        payload.OC = payload.dimensions.filter((d) => d.dimensionCode === "OC");
        payload.COUNTRY = payload.dimensions.filter(
          (d) => d.dimensionCode === "COUNTRY"
        );
      }
      return { ...state, ...payload };
    }
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

interface MySetupsContextValue extends MySetupsState {
  fetchSetups: (
    endpoints: Array<
      ENDPOINTMAP | Partial<Record<ENDPOINTMAP, EndpointOptions>>
    >,
    resolveAll?: boolean
  ) => Promise<void>;
}

const MySetupsContext = createContext<MySetupsContextValue | undefined>(
  undefined
);

export const MySetupsProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchSetups = useCallback(
    async (
      setupsArray: Array<ENDPOINTMAP | Record<ENDPOINTMAP, EndpointOptions>>,
      resolveAll: boolean = false
    ) => {
      if (!Array.isArray(setupsArray) || setupsArray.length === 0) {
        toast.error(
          "Wrong usage of fetchSetups: provide a non-empty array of setup names."
        );
        return;
      }

      try {
        const res = await fetch("/api/setups", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoints: setupsArray, resolveAll }),
        });

        const json = await res.json();
        dispatch({ type: "PATCH", payload: json });
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch setups.");
      }
    },
    []
  );

  return (
    <MySetupsContext.Provider value={{ ...state, fetchSetups }}>
      {children}
    </MySetupsContext.Provider>
  );
};

export const useMySetups = (): MySetupsContextValue => {
  const ctx = useContext(MySetupsContext);
  if (!ctx) {
    throw new Error("useMySetups must be used within MySetupsProvider");
  }
  return ctx;
};
