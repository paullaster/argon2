import React, { useEffect, useMemo } from "react";
import FormSelect from "@/app/components/inputs/FormSelect";
import { useMySetups } from "@/app/context/SetupContext";
import FormInput from "@/app/components/inputs/FormInput";

interface DimensionsInputProps {
  globalDimension1Code: string;
  globalDimension2Code: string;
  globalDimension3Code?: string;
  globalDimension4Code?: string;
  budgetCode?: string;
  projectCode?: string;
  fieldClasses?: string;
  showOC?: boolean;
  showDepartment?: boolean;
  showCountry?: boolean;
  showProject?: boolean;
  showBudgetCode?: boolean;
  isReadOnly?: boolean;
  onFormChange: (field: string, value: any) => void;
  fieldNames?: {
    dimension1?: string;
    dimension2?: string;
    dimension3?: string;
    dimension4?: string;
    budget?: string;
    project?: string;
  };
}

const DimensionsInput: React.FC<DimensionsInputProps> = ({
                                                           globalDimension1Code,
                                                           globalDimension2Code,
                                                           globalDimension3Code = "",
                                                           globalDimension4Code = "",
                                                           budgetCode = "",
                                                           projectCode = "",
                                                           fieldClasses = 'col-md-3',
                                                           showOC = true,
                                                           showDepartment = true,
                                                           showCountry = true,
                                                           showProject = true,
                                                           showBudgetCode = false,
                                                           isReadOnly = false,
                                                           onFormChange,
                                                           fieldNames = {
                                                             dimension1: "globalDimension1Code",
                                                             dimension2: "globalDimension2Code",
                                                             dimension3: "globalDimension3Code",
                                                             dimension4: "globalDimension4Code",
                                                             budget: "budgetCode",
                                                             project: "projectCode"
                                                           }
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
    return DEPARTMENTS.filter((department: Record<string, any>) => department.parentDimensionValue === globalDimension1Code)
  }, [DEPARTMENTS, globalDimension1Code]);

  const projects = useMemo(() => {
    return PROJECT.filter((project: Record<string, any>) => project.parentDimensionValue === globalDimension1Code)
  }, [PROJECT, globalDimension1Code]);

  return (
    <>
      {showOC && (
        <div className={fieldClasses}>
          <FormSelect
            label="OC/Section"
            value={globalDimension1Code}
            placeholder="Select OC"
            onChange={(value) =>
              onFormChange(fieldNames.dimension1!, value)
            }
            options={OC.map((d) => ({
              code: d.code,
              description: d.description
            }))}
            required
            disabled={isReadOnly}
            isSearchable={true}
          />
        </div>
      )}
      {showDepartment && costCenters.length > 0 && (
        <div className={fieldClasses}>
          <FormSelect
            label="Cost Center"
            value={globalDimension2Code}
            placeholder="Select Cost Center"
            onChange={(value) =>
              onFormChange(fieldNames.dimension2!, value)
            }
            options={costCenters.map((d) => ({
              code: d.code,
              description: d.description,
            }))}
            required
            disabled={isReadOnly}
            isSearchable={true}
          />
        </div>
      )}
      {(showBudgetCode || costCenters.length === 0) && (
        <div className={fieldClasses}>
          <FormInput
            label="Budget Code"
            value={budgetCode}
            onChange={(value) => onFormChange(fieldNames.budget!, value)}
            placeholder="Enter Budget Code"
            required
            disabled={isReadOnly}
          />
        </div>
      )}
      {showCountry && (
        <div className={fieldClasses}>
          <FormSelect
            label="Country"
            value={globalDimension3Code}
            placeholder="Select Country"
            onChange={(value) =>
              onFormChange(fieldNames.dimension3!, value)
            }
            options={COUNTRY.map((d) => ({
              code: d.code,
              description: d.description,
            }))}
            disabled={isReadOnly}
            isSearchable={true}
          />
        </div>
      )}
      {showProject && (
        <div className={fieldClasses}>
          {projects.length > 0 ? (
            <FormSelect
              label="Project"
              value={globalDimension4Code}
              placeholder="Select Project"
              onChange={(value) =>
                onFormChange(fieldNames.dimension4!, value)
              }
              options={PROJECT.map((d) => ({
                code: d.code,
                description: d.description,
              }))}
              disabled={isReadOnly}
              isSearchable={true}
            />
          ) : (
            <FormInput
              label="Project Code"
              value={projectCode}
              onChange={(value) => onFormChange(fieldNames.project!, value)}
              placeholder="Enter Project Code"
              required
              disabled={isReadOnly}
            />
          )}
        </div>
      )}
    </>
  );
}

export default DimensionsInput;