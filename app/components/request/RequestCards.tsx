"use client";

import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePageLoader } from "../../context/PageLoaderContext";
import { useSidebarContext } from "../../context/SidebarContext";
import AdvanceCard from "./AdvanceCard";
import ExpenseClaimCard from "./ExpenseClaimCard";
// import RequisitionCard from "@/app/components/request/RequisitionCard";

export default function RequestCards() {
  const router = useRouter();
  const {actions: loaderActions} = usePageLoader();
  const {dispatcher: dispatchLoader} = loaderActions;
  const {isCollapsed} = useSidebarContext();
  const [isUltraWideScreen, setIsUltraWideScreen] = useState(false);

  const handleNavigate = (e: React.MouseEvent | null, href: string) => {
    if (e) {
      e.stopPropagation();
    }

    dispatchLoader({
      type: "PATCH_LOADING_STATE",
      payload: {
        loading: true,
        message: "",
      },
    });
    requestAnimationFrame(() => {
      startTransition(
        () => (
          router.push(href),
            dispatchLoader({
              type: "PATCH_LOADING_STATE",
              payload: {
                loading: false,
                message: "",
              },
            })
        )
      );
    });
  };

  useEffect(() => {
    router.prefetch("/dashboard/make-request/advances");
    router.prefetch("/dashboard/make-request/travel");
    router.prefetch("/dashboard/make-request/advanceClaims");
    router.prefetch("/dashboard/make-request/requisitions");
  }, [router]);

  useEffect(() => {
    const checkWidth = () => {
      setIsUltraWideScreen(window.innerWidth >= 2560);
    };

    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  return (
    <div
      className={`row g-3 ${
        isUltraWideScreen
          ? "row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4"
          : isCollapsed
            ? "row-cols-1 row-cols-md-2 row-cols-lg-4"
            : "row-cols-1 row-cols-md-2 row-cols-lg-3"
      }`}
    >
      <AdvanceCard handleNavigate={handleNavigate}/>
      <ExpenseClaimCard handleNavigate={handleNavigate}/>
      {/*<RequisitionCard handleNavigate={handleNavigate}/>*/}
    </div>
  );
}