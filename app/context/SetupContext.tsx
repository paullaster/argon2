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
import { BillingItem, UnitOfMeasure } from "@/app/types/requisition";
import { decodeValue } from "@/app/utils/helpers";

const localSetupCache = new Map<string, { data: any; expiresAt: number }>();
const CACHE_TTL_MS = 2 * 60 * 1000;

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
  unitsOfMeasure: [] as UnitOfMeasure[],
  itemUnitOfMeasures: [] as UnitOfMeasure[],
  paymentMethods: [],
  banks: [],
  bankBranches: [],
  billingItemCategories: [],
  billingItems: [] as BillingItem[],
  locations: [],
  employees: [],
  employeeBanks: [],
  payrollPeriods: [],
  purposeOfTravel: [],
  countries: [],
  countriesRegions: [],
  cities: [],
  modeOfTransport: [],
  perDiemAllotments: [],
  genders: [],
  profileTitles: [],
  userProfiles: [],
  missionTypes: [],
  cashHours: [],
  cashRequestPurposes: [],
};

type MySetupsState = typeof state;
const initialState: MySetupsState = {...state};

type Action =
  | { type: "PATCH"; payload: Partial<MySetupsState> }
  | { type: "RESET" };

function reducer(state: MySetupsState, action: Action): MySetupsState {
  switch (action.type) {
    case "PATCH": {
      const payload = {...action.payload};
      if (payload.dimensions) {
        payload.dimensions = payload.dimensions.map((d: Record<string, any>) => ({...d, description: `${d.code} - ${d.name}`}));
        payload.PROJECT = payload.dimensions.filter((d: Record<string, any>) => d.dimensionCode === "PROJECT");
        payload.DEPARTMENTS = payload.dimensions.filter((d) => d.dimensionCode === "DEPARTMENTS");
        payload.OC = payload.dimensions.filter((d) => d.dimensionCode === "OC")
        payload.COUNTRY = payload.dimensions.filter((d) => d.dimensionCode === "COUNTRY");
      }

      if (payload.billingItems) {
        payload.billingItems = payload.billingItems.filter(
          (item: BillingItem) => item.type === "Item" || decodeValue(item.type) === "G/L Account"
        );
      }

      if (payload.globalCurrencies) {
        payload.globalCurrencies = payload.globalCurrencies
          .filter((currency: Record<string, any>) => currency.code !== 'EURO PAY')
          .map((currency: Record<string, any>) => ({...currency, description: currency.displayName}));
      }

      return {...state, ...payload};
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
    ignoreCache?: boolean,
    resolveAll?: boolean
  ) => Promise<void>;
}

const MySetupsContext = createContext<MySetupsContextValue | undefined>(
  undefined
);

export const MySetupsProvider = ({children}: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchSetups = useCallback(
    async (
      setupsArray: Array<ENDPOINTMAP | Record<ENDPOINTMAP, EndpointOptions>>,
      ignoreCache: boolean = false,
      resolveAll: boolean = false
    ) => {
      if (!Array.isArray(setupsArray) || setupsArray.length === 0) {
        toast.error(
          "Wrong usage of fetchSetups: provide a non-empty array of setup names."
        );
        return;
      }

      try {
        const now = Date.now();

        const missingEndpoints = ignoreCache
          ? setupsArray
          : setupsArray.filter((setup) => {
            const key =
              typeof setup === "string" ? setup : Object.keys(setup)[0];
            const cached = localSetupCache.get(key);
            return !cached || now > cached.expiresAt;
          });

        if (missingEndpoints.length === 0) {
          return;
        }

        const res = await fetch("/api/setups", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({endpoints: missingEndpoints, resolveAll}),
        });

        const json = await res.json();

        dispatch({type: "PATCH", payload: json});

        const expiresAt = Date.now() + CACHE_TTL_MS;
        for (const key of Object.keys(json)) {
          localSetupCache.set(key, {data: json[key], expiresAt});
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch setups.");
      }
    },
    []
  );

  return (
    <MySetupsContext.Provider value={{...state, fetchSetups}}>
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
