import React, { useEffect, useMemo } from "react";
import { Requisition } from "@/app/types/requisition";
import FormSelect from "@/app/components/inputs/FormSelect";
import { useMySetups } from "@/app/context/SetupContext";
import FormInput from "@/app/components/inputs/FormInput";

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

  const costCenters = useMemo(() => {
    if (formData.globalDimension1Code) {
      return DEPARTMENTS.filter((department: Record<string, any>) => department.parentDimensionValue === formData.globalDimension1Code)
    }

    return DEPARTMENTS;
  }, [DEPARTMENTS, formData.globalDimension1Code]);

  const projects = useMemo(() => {
    if (formData.globalDimension1Code) {
      return PROJECT.filter((project: Record<string, any>) => project.parentDimensionValue === formData.globalDimension1Code)
    }

    return PROJECT;
  }, [PROJECT, formData.globalDimension1Code]);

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
          {costCenters.length > 0 ? (
            <FormSelect
              label="Cost Center"
              value={formData.globalDimension2Code}
              placeholder="Select Cost Center"
              onChange={(value) =>
                handleFormChange("globalDimension2Code", value)
              }
              options={costCenters.map((d) => ({
                code: d.code,
                description: `${d.code} - ${d.name}`,
              }))}
              required
              disabled={isReadOnly}
              isSearchable={true}
            />
          ) : (
            <FormInput
              label="Budget Code"
              value={formData.budgetCode}
              onChange={(value) => handleFormChange("budgetCode", value)}
              placeholder="Enter Budget Code"
              required
              disabled={isReadOnly}
            />
          )}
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
          {projects.length > 0 ? (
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
          ) : (
            <FormInput
              label="Project Code"
              value={formData.projectCode}
              onChange={(value) => handleFormChange("projectCode", value)}
              placeholder="Enter Project Code"
              required
              disabled={isReadOnly}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default DimensionsSection;