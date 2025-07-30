"use client";

import React, {useEffect, useState} from "react";
import { useMySetups } from "../../../context/SetupContext";
import { Save, XCircle } from "lucide-react";
import { Dependant } from "@/app/types/profiles";
import { createResource, patchResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";
import Select from "react-select";

interface DependantFormProps {
  form: Dependant;
  onChange: (field: keyof Dependant, value: string) => void;
  // onSave: () => void;
  onCancel: () => void;
  onSubmitSuccess: () => void;
  dependant?: Dependant;
  isEditing?: boolean;
}

export default function DependantForm({
                                        form,
                                        onChange,
                                        onCancel,
                                        onSubmitSuccess,
                                        dependant = null,
                                        isEditing,
                                      }: DependantFormProps) {
  const { data: session } = useSession();
  const { genders, countries, fetchSetups } = useMySetups();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true)
    const profileNo = session?.user?.profile?.no;
    if (!profileNo) {
      Swal.fire('Error', 'No profile found', 'error');
      return;
    }
    const payload: Dependant = {
      name: form.name,
      relation: form.relation,
      countryOfOrigin: form.countryOfOrigin,
      dob: form.dob,
      gender: form.gender,
      lineNo: form.lineNo,
      profileNo: profileNo,
      passportNo: form.passportNo,
      passportIssueDate: form.passportIssueDate,
      passportExpiryDate: form.passportExpiryDate,
      passportPlaceofIssue: form.passportPlaceofIssue,
    };

    try {
      let res;
      if (isEditing) {
        // Update existing dependant
        res = await patchResource("profileDependants", {
          primaryKey: ["systemId"],
          data: {
            ...payload,
            systemId: dependant.systemId,
          }
        });
      } else {
        // Create new dependant
        res = await createResource('profileDependants', {
          data: payload
        });
      }

      if (res?.error) throw new Error(res.error.message);
      if (!res) throw new Error(dependant ? "Update failed" : "Save failed");

      Swal.fire("Success", `Dependant ${dependant ? 'updated' : 'saved'} successfully`, "success");
      onSubmitSuccess();
      onCancel();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : (dependant ? "Update failed" : "Save failed");
      Swal.fire('Error', message, 'error');
    } finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    fetchSetups(["genders", "countries"]);
  }, [fetchSetups]);

  return (
      <div className="px-1">
        <div className="row">
          <div className="mb-3 col-md-12">
            <label className="form-label">Full Name</label>
            <input
                type="text"
                className="form-control"
                value={form?.name || ""}
                onChange={(e) => onChange("name", e.target.value)}
            />
          </div>
        </div>

        <div className="row">
          <div className="mb-3 col-md-6">
            <label className="form-label">Relationship</label>
            <select
                className="form-select"
                value={form?.relation || ""}
                onChange={(e) => onChange("relation", e.target.value)}
            >
              <option value="">Select Relationship</option>
              <option value="Spouse">Spouse</option>
              <option value="Child">Child</option>
            </select>
          </div>

          <div className="mb-3 col-md-6">
            <label className="form-label">Date of Birth</label>
            <input
                type="date"
                className="form-control"
                value={form?.dob || ""}
                onChange={(e) => onChange("dob", e.target.value)}
            />
          </div>
        </div>

        <div className="row">
          <div className="mb-3 col-md-6">
            <label className="form-label">Gender</label>
            <select
                className="form-select"
                value={form?.gender || ""}
                onChange={(e) => onChange("gender", e.target.value)}
            >
              <option value="">Select Gender</option>
              {genders?.map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.description}
                  </option>
              ))}
            </select>
          </div>

          <div className="mb-3 col-md-6">
            <label className="form-label">Nationality</label>
            <Select
                className="basic-single"
                classNamePrefix="select"
                value={countries.find((c) => c.code === form?.countryOfOrigin) || null}
                onChange={(selectedOption) =>
                    onChange("countryOfOrigin", selectedOption?.code || "")
                }
                options={countries}
                getOptionLabel={(option) => option.name}
                getOptionValue={(option) => option.code}
                isSearchable
                placeholder="Select Country"
            />

          </div>
        </div>

        <div className="row">
          <div className="mb-3 col-md-6">
            <label className="form-label">Passport Number</label>
            <input
                type="text"
                className="form-control"
                value={form?.passportNo || ""}
                placeholder="Enter passport number"
                onChange={(e) => onChange("passportNo", e.target.value)}
            />
          </div>
          <div className="mb-3 col-md-6">
            <label className="form-label">Passport Place of Issue</label>
            <input
                type="text"
                className="form-control"
                value={form?.passportPlaceofIssue || ""}
                placeholder="Enter place of issue"
                onChange={(e) => onChange("passportPlaceofIssue", e.target.value)}
            />
          </div>
        </div>

        <div className="row">
          <div className="mb-3 col-md-6">
            <label className="form-label">Passport Issue Date</label>
            <input
                type="date"
                className="form-control"
                value={form?.passportIssueDate || ""}
                onChange={(e) => onChange("passportIssueDate", e.target.value)}
            />
          </div>
          <div className="mb-3 col-md-6">
            <label className="form-label">Passport Expiry Date</label>
            <input
                type="date"
                className="form-control"
                value={form?.passportExpiryDate || ""}
                onChange={(e) => onChange("passportExpiryDate", e.target.value)}
            />
          </div>
        </div>

        <div className="d-flex justify-content-end mt-3">
          <button
              className="btn btn-secondary me-2 d-flex align-items-center gap-1"
              onClick={onCancel}
              disabled={loading}
          >
            <XCircle size={16} /> Cancel
          </button>
          <button
              className="btn btn-primary d-flex align-items-center gap-1"
              onClick={handleSubmit}
              disabled={loading}
          >
            <Save size={16} />
            {loading
                ? "Saving..."
                : isEditing
                    ? "Update Dependant"
                    : "Save Dependant"}
          </button>
        </div>
      </div>
  );
}