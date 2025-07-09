"use client";

import { useEffect, useMemo, useState } from "react";
import { useBreadcrumb } from "../../../context/BreadcrumbContext";
import { Wallet, FileClock, ClipboardList, BadgeCheck, Layers3 } from "lucide-react";
import SummaryCards from "../../../components/cards/SummaryCards";
import TravelRequestWizard from "../../../components/travel/TravelRequestWizard";
import CustomModal from "../../../components/modals/CustomModal";
import { useSession } from "next-auth/react";
import { getResource } from "../../../lib/api/http";
import { toast } from "react-toastify";
import { decodeValue, formatNumber } from "@/app/utils/helpers";
import ReusableTabbedTable from "@/app/components/tables/ReusableTabbedTable";
import TravelRequestTable from "@/app/components/travel/TravelRequestTable";

export default function TravelClient() {
  const { setBreadcrumb } = useBreadcrumb();

  const { data: session } = useSession();
  const profileNo = session?.user?.profile?.no;
  const [travelRequests, setTravelRequests] = useState([]);
  const [profile, setProfile] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);

  const user_profile = session?.user?.profile;
  const isEmployee = user_profile?.type === "Employee";

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setIsLoading(true);

        const res = await getResource("travelRequests", {
          params: {
            filters: {
              travellerNo: profileNo,
            },
          },
        });

        if (res.error) {
          console.log("Travel request error: ", res.error);
          toast.error(res.error.message);
        } else {
          setTravelRequests([...res.value]);
        }
      } catch (error: any) {
        console.log("Error fetching travel request!", error.message);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchProfile = async () => {
      try {
        const res = await getResource("travelProfile", {
          params: {
            filters: {
              no: profileNo,
            },
          },
        });

        if (res.error) {
          console.log("Response Error: ", res.error);
          toast.error(res.error.message);
        } else {
          setProfile(res.value.at(0));
        }
      } catch (error: any) {
        console.log("Error fetching profile!", error.message);
      }
    };

    fetchRequests();
    fetchProfile();
  }, [profileNo]);

  const [showModal, setShowModal] = useState(false);

  const handleNewRequestClick = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  const [placement, setPlacement] = useState<
    "right" | "top" | "bottom" | "left"
  >("top");
  useEffect(() => {
    const saved = localStorage.getItem("advancePlacement") as
      | "right"
      | "top"
      | "bottom"
      | "left"
      | null;

    if (saved && saved !== placement) {
      setPlacement(saved);
    }
  }, [placement]);

  const handleChangePlacement = (
    newPlacement: "right" | "top" | "bottom" | "left"
  ) => {
    setPlacement(newPlacement);
    localStorage.setItem("advancePlacement", newPlacement);
  };

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", path: "/dashboard" },
      { label: "Make Request", path: "/dashboard/make-request" },
      { label: "Travel Request", path: "/dashboard/make-request/travel" },
    ]);
  }, [setBreadcrumb]);

  const openRequestsCounts = useMemo(() => {
    return travelRequests.filter(request => request.approvalStatus === 'Open').length;
  }, [travelRequests]);

  const pendingRequestsCounts = useMemo(() => {
    return travelRequests.filter(request => decodeValue(request.approvalStatus) === 'Pending Approval').length;
  }, [travelRequests]);

  const releasedRequestsCounts = useMemo(() => {
    return travelRequests.filter(request => request.approvalStatus === 'Released').length;
  }, [travelRequests]);

  const totalRequests = useMemo(() => {
    return travelRequests.length;
  }, [travelRequests]);

  const cards = useMemo(() => {
    return [
      {
        title: "Open Requests",
        value: `${formatNumber(openRequestsCounts)} Open`,
        description: "Open Requests",
        icon: <FileClock size={28} />,
        bgColorClass: "bg-light-info",
        textColorClass: "text-info",
      },
      {
        title: "Pending Requests",
        value: `${formatNumber(pendingRequestsCounts)} Pending`,
        description: "Pending Requests",
        icon: <ClipboardList size={28} />,
        bgColorClass: "bg-light-warning",
        textColorClass: "text-warning",
      },
      {
        title: "Released Requests",
        value: `${formatNumber(releasedRequestsCounts)} Released`,
        description: "Released Requests",
        icon: <BadgeCheck size={28} />,
        bgColorClass: "bg-light-success",
        textColorClass: "text-success",
      },
      {
        title: "Total Requests",
        value: `${formatNumber(totalRequests)} Total`,
        description: "Total Requests",
        icon: <Layers3 size={28} />,
        bgColorClass: "bg-light-warning",
        textColorClass: "text-secondary",
      },
    ]
  }, [openRequestsCounts, pendingRequestsCounts, releasedRequestsCounts, totalRequests]);

  const openRequests = useMemo(() => {
    return travelRequests.filter((item) => item.approvalStatus === 'Open')
  }, [travelRequests])

  const pendingRequests = useMemo(() => {
    return travelRequests.filter((item) => decodeValue(item.approvalStatus) === 'Pending Approval')
  }, [travelRequests])

  const approvedRequests = useMemo(() => {
    return travelRequests.filter((item) => item.approvalStatus === 'Released')
  }, [travelRequests])

  const tabData = [
    { key: "open", label: "Open", data: openRequests },
    { key: "pending", label: "Pending", data: pendingRequests },
    { key: "released", label: "Approved", data: approvedRequests },
  ];

  const newTravelButton = isEmployee ? (
    <button
      className="btn bg-danger text-white btn-md"
      onClick={handleNewRequestClick}
    >
      <i className="fa fa-plus me-1" />
      New Travel Request
    </button>
  ) : null;

  const tabbedTable = (
    <ReusableTabbedTable
      tabs={tabData}
      defaultActiveKey="open"
      renderTable={({data}) => (
        <TravelRequestTable
          data={data}
          loading={isLoading}
          profile={profile}
        />
      )}
    />
  )

  return (
    <div className="page-content dashboard-container p-3">
      {placement === "top" && (
        <div className="row gx-1 mb-1">
          <div className="col-12">
            <SummaryCards
              cards={cards}
              layout="horizontal"
              currentPlacement="top"
              onPlacementChange={handleChangePlacement}
              actionButton={
                <button
                  className="btn bg-danger text-white btn-md"
                  onClick={handleNewRequestClick}
                >
                  <i className="fa fa-plus me-1" />
                  New Travel Request
                </button>
              }
            />
          </div>
        </div>
      )}

      <div className="row gx-1">
        {placement === "left" && (
          <>
            <div className="col-lg-3">
              <SummaryCards
                cards={cards}
                layout="horizontal"
                currentPlacement="top"
                onPlacementChange={handleChangePlacement}
                actionButton={newTravelButton}
              />
            </div>
            <div className="col-lg-9">
              <div className="card h-100 p-2">
                {tabbedTable}
              </div>
            </div>
          </>
        )}

        {placement === "right" && (
          <>
            <div className="col-lg-9">
              <div className="card h-100 p-2">
                {tabbedTable}
              </div>
            </div>
            <div className="col-lg-3">
              <SummaryCards
                cards={cards}
                layout="horizontal"
                currentPlacement="top"
                onPlacementChange={handleChangePlacement}
                actionButton={
                  <button
                    className="btn bg-danger text-white btn-md"
                    onClick={handleNewRequestClick}
                  >
                    <i className="fa fa-plus me-1" />
                    New Travel Request
                  </button>
                }
              />
            </div>
          </>
        )}

        {(placement === "top" || placement === "bottom") && (
          <div className="col-12">
            <div className="card h-100 p-2">
              {tabbedTable}
            </div>
          </div>
        )}
      </div>

      {placement === "bottom" && (
        <div className="row gx-1 mt-2">
          <div className="col-12">
            <SummaryCards
              cards={cards}
              layout="horizontal"
              currentPlacement="top"
              onPlacementChange={handleChangePlacement}
              actionButton={
                <button
                  className="btn bg-danger text-white btn-md"
                  onClick={handleNewRequestClick}
                >
                  <i className="fa fa-plus me-1" />
                  New Travel Request
                </button>
              }
            />
          </div>
        </div>
      )}
      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title="New Travel Request"
        size="xl"
        titleIcon={<Wallet size={18} className="text-white" />}
      >
        <div className="row">
          <div className="col-md-12">
            <TravelRequestWizard profile={profile} />
          </div>
        </div>
      </CustomModal>
    </div>
  );
}
