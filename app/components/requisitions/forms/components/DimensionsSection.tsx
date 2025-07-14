import React, { useEffect } from "react";
import { Requisition } from "@/app/types/requisition";
import FormSelect from "@/app/components/inputs/FormSelect";
import { useMySetups } from "@/app/context/SetupContext";

interface DimensionsSectionProps {
  formData: Requisition;
  isReadOnly?: boolean;
  handleFormChange: (field: keyof Requisition, value: any) => void;
}

const DimensionsSection: React.FC<DimensionsSectionProps> = ({
                                                               formData,
                                                               isReadOnly = false,
                                                               handleFormChange,
                                                             }) => {
  const {
    OC,
    DEPARTMENTS,
    PROJECT,
    COUNTRY,
    fetchSetups,
  } = useMySetups();

  useEffect(() => {
    const loadSetups = async () => {
      try {
        await fetchSetups(["dimensions"]);
      } catch (error: any) {
        console.error("Dimensions fetching error:", error);
      }
    };

    loadSetups();
  }, [fetchSetups]);

  return (
    <div className="mb-3">
      <label className="form-label">Specify Dimensions</label>
      <div className="row flex-grow-1 mb-2">
        <div className="col-md-6 mb-2">
          <FormSelect
            label="OC/Section"
            value={formData.globalDimension1Code}
            placeholder="Select OC"
            onChange={(value) =>
              handleFormChange("globalDimension1Code", value)
            }
            options={OC.map((d) => ({
              code: d.code,
              description: `${d.code} - ${d.name}`
            }))}
            required
            disabled={isReadOnly}
            isSearchable={true}
          />
        </div>
        <div className="col-md-6 mb-2">
          <FormSelect
            label="Cost Center"
            value={formData.globalDimension2Code}
            placeholder="Select Cost Center"
            onChange={(value) =>
              handleFormChange("globalDimension2Code", value)
            }
            options={DEPARTMENTS.map((d) => ({
              code: d.code,
              description: `${d.code} - ${d.name}`,
            }))}
            required
            disabled={isReadOnly}
            isSearchable={true}
          />
        </div>
        <div className="col-md-6 mb-2">
          <FormSelect
            label="Country"
            value={formData.globalDimension3Code}
            placeholder="Select Country"
            onChange={(value) =>
              handleFormChange("globalDimension3Code", value)
            }
            options={COUNTRY.map((d) => ({
              code: d.code,
              description: d.name,
            }))}
            disabled={isReadOnly}
            isSearchable={true}
          />
        </div>
        <div className="col-md-6 mb-2">
          <FormSelect
            label="Project"
            value={formData.globalDimension4Code}
            placeholder="Select Project"
            onChange={(value) =>
              handleFormChange("globalDimension4Code", value)
            }
            options={PROJECT.map((d) => ({
              code: d.code,
              description: `${d.code} - ${d.name}`,
            }))}
            disabled={isReadOnly}
            isSearchable={true}
          />
        </div>
      </div>
    </div>
  );
}

export default DimensionsSection;