"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useReducer,
  useMemo,
  useCallback,
} from "react";

interface ActionType {
  type: string;
  payload: any;
}

const iniatialLoaderState = {
  loading: false,
  message: "Please wait a minute...",
  actions: {
    /* eslint-disable @typescript-eslint/no-unused-vars */
    dispatcher: (option: ActionType): void => { },
  },
};

export type LoaderState = typeof iniatialLoaderState;
const loadingStateReducer = (
  state: Partial<LoaderState>,
  action: ActionType
) => {
  switch (action.type) {
    case "PATCH_LOADING_STATE": {
      return {
        ...state,
        ...action.payload,
      };
    }
  }
};

const PageLoaderContext = createContext<LoaderState | undefined>(undefined);

export function PageLoaderProvider({ children }: { children: ReactNode }) {
  const [loaderState, dispatcher] = useReducer(
    loadingStateReducer,
    iniatialLoaderState
  );


  const dispatcherCaller = useCallback((option: ActionType) => {
    dispatcher(option);
  }, []);

  const loaderContextValue = useMemo(
    () => ({
      ...loaderState,
      actions: {
        ...loaderState.actions,
        dispatcher: dispatcherCaller,
      },
    }),
    [loaderState, dispatcherCaller]
  );

  return (
    <PageLoaderContext.Provider value={loaderContextValue}>
      {children}
    </PageLoaderContext.Provider>
  );
}

export function usePageLoader() {
  const context = useContext(PageLoaderContext);
  if (!context) {
    throw new Error("usePageLoader must be used within a PageLoaderProvider");
  }
  return context;
}
