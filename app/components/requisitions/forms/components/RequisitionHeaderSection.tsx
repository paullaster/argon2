import React from "react";
import { UploadCloud } from "lucide-react";
import { Attachment, REQUEST_FOR_OPTIONS, Requisition } from "@/app/types/requisition";
import { employeeName } from "@/app/utils/helpers";
import FormFileInput from "@/app/components/inputs/FormFileInput";
import FormSwitch from "@/app/components/inputs/FormSwitch";
import FormInput from "@/app/components/inputs/FormInput";
import FormSelect from "@/app/components/inputs/FormSelect";

interface RequisitionHeaderSectionProps {
  formData: Requisition;
  requestFor: string;
  attachments: Attachment[];
  isReadOnly: boolean;
  isEdit: boolean;
  employees: any[];
  locations: any[];
  globalCurrencies: any[];
  handleFormChange: (field: keyof Requisition, value: any) => void;
  setRequestFor: (value: string) => void;
  setAttachments: (files: Attachment[]) => void;
  handleViewAttachment: (file: Attachment) => void;
  handleDeleteAttachment: (file: Attachment) => void;
}

const RequisitionHeaderSection: React.FC<RequisitionHeaderSectionProps> = ({
                                                                             formData,
                                                                             requestFor,
                                                                             attachments,
                                                                             isReadOnly,
                                                                             isEdit,
                                                                             employees,
                                                                             locations,
                                                                             globalCurrencies,
                                                                             handleFormChange,
                                                                             setRequestFor,
                                                                             setAttachments,
                                                                             handleViewAttachment,
                                                                             handleDeleteAttachment,
                                                                           }) => (
  <div className="row flex-grow-1 mb-3">
    <div className="col-md-4 mb-2">
      <FormInput
        label="Title"
        value={formData.title}
        onChange={(value) => handleFormChange("title", value)}
        placeholder="Enter title"
        required
        disabled={isReadOnly}
      />
    </div>

    <div className="col-md-4 mb-2">
      <FormInput
        label="Description"
        value={formData.description}
        onChange={(value) => handleFormChange("description", value)}
        placeholder="Enter brief description"
        required
        disabled={isReadOnly}
      />
    </div>

    <div className="col-md-4 mb-2">
      <FormSelect
        label="Who are you requesting for?"
        value={requestFor}
        onChange={setRequestFor}
        options={REQUEST_FOR_OPTIONS}
        required
        disabled={isReadOnly}
      />
    </div>

    {requestFor === "another" && (
      <div className="col-md-4 mb-2">
        <FormSelect
          label="Request For"
          value={formData.requestedFor}
          onChange={(value) => handleFormChange("requestedFor", value)}
          options={employees.map((item) => ({
            code: item.number,
            description: employeeName(item),
          }))}
          required
          disabled={isReadOnly}
        />
      </div>
    )}

    <div className="col-md-4 mb-2">
      <FormInput
        type="date"
        label="Due Date"
        value={formData.dueDate}
        onChange={(value) => handleFormChange("dueDate", value)}
        required
        disabled={isReadOnly}
      />
    </div>

    <div className="col-md-4 mb-2">
      <FormSelect
        label="Currency"
        value={formData.currencyCode}
        placeholder="-- Select Currency --"
        onChange={(value) => handleFormChange("currencyCode", value)}
        options={globalCurrencies.map((item) => ({
          code: item.code,
          description: item.displayName,
        }))}
        required
        disabled={isReadOnly}
      />
    </div>

    <div className="col-md-4 mb-2">
      <FormSelect
        label="Location"
        value={formData.locationCode}
        placeholder="-- Select Location --"
        onChange={(value) => handleFormChange("locationCode", value)}
        options={locations.map((item) => ({
          code: item.code,
          description: item.name,
        }))}
        disabled={isReadOnly}
      />
    </div>

    <div className="col-md-4 mb-2">
      <FormFileInput
        label={
          <>
            <UploadCloud size={14} className="me-1"/> Upload Attachment
          </>
        }
        value={attachments}
        multiple={true}
        preview={isEdit}
        onChange={setAttachments}
        onView={handleViewAttachment}
        onRemove={handleDeleteAttachment}
        disabled={isReadOnly}
      />
    </div>

    <div className="col-md-4 mb-2">
      <FormSwitch
        label="Is urgent?"
        id="urgent"
        value={formData.urgent}
        onChange={(value) => handleFormChange("urgent", value)}
      />

      {formData.urgent && (
        <FormInput
          value={formData.urgencyReasons}
          onChange={(value) => handleFormChange("urgencyReasons", value)}
          placeholder="Why is the request urgent?"
          required
          disabled={isReadOnly}
        />
      )}
    </div>
  </div>
);

export default RequisitionHeaderSection;