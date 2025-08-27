import React, { useCallback, useEffect, useState } from 'react';
import { getResource } from "@/app/lib/api/http";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import Swal from "sweetalert2";

interface ChecklistItem {
  systemId: string;
  visaType: string;
  code: string;
  description: string;
}

interface GroupedChecklist {
  [travellerName: string]: ChecklistItem[];
}

export default function VisaChecklist({ travelRoutes }: { travelRoutes: Array<Record<string, any>> }) {
  const [visaChecklist, setVisaChecklist] = useState<GroupedChecklist>({});
  const { dispatcher } = usePageLoader().actions;

  const showErrorAlert = useCallback(async (title: string, error: unknown) => {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    await Swal.fire(title, errorMessage, "error");
  }, []);

  const setLoadingState = useCallback((loading: boolean, message = '') => {
    dispatcher({
      type: 'PATCH_LOADING_STATE',
      payload: { loading, message }
    });
  }, [dispatcher]);

  const groupChecklistItems = useCallback((items: ChecklistItem[]): GroupedChecklist => {
    return items.reduce((acc: GroupedChecklist, item: ChecklistItem) => {
      const name = item.visaType || 'Unknown Visa';
      if (!acc[name]) acc[name] = [];
      acc[name].push(item);
      return acc;
    }, {});
  }, []);

  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        const visas = [...new Set(travelRoutes.map(item => item.visaRequired))]
        setLoadingState(true, 'Fetching Visa Checklist...');

        const res = await getResource('visaChecklist', {});

        if (res.error) {
          throw new Error(res.error.message || 'Failed to fetch checklist');
        }

        const applicableChecklist = res.value.filter(item => visas.includes(item.visaType))

        setVisaChecklist(groupChecklistItems(applicableChecklist));
      } catch (error: unknown) {
        await showErrorAlert("Error fetching checklist", error);
      } finally {
        setLoadingState(false);
      }
    };

    fetchChecklist();
  }, []);

  const renderTravelChecklists = () => {
    if (Object.keys(visaChecklist).length === 0) {
      return (
        <div className="alert alert-warning mt-3">
          No checklist items found for this travel request.
        </div>
      );
    }

    return Object.entries(visaChecklist).map(([visa, items]) => (
      <div key={visa} className="mb-4">
        <div className="bg-danger p-2 rounded">
          <h5 className="text-white fw-bold m-0">Visa: {visa}</h5>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mt-2">
            <thead className="table-light">
            <tr>
              <th>#</th>
              <th>Description</th>
            </tr>
            </thead>
            <tbody>
            {items.map((row: ChecklistItem, idx) => (
              <tr key={row.systemId}>
                <td>{idx + 1}</td>
                <td>{row.description}</td>
              </tr>
            ))}
            </tbody>
          </table>
        </div>
      </div>
    ));
  };

  return (
    <div className="row g-3">
      <div className="col-12">
        {renderTravelChecklists()}
      </div>
    </div>
  );
}