"use client";

import AdminNotesCard from "./AdminNotesCard";
import CustomerCard from "./CustomerCard";
import OrderEditCard from "./OrderEditCard";
import ProjectEditCard from "./ProjectEditCard";

import {
  type AdminOrderEditorInitialData,
  useAdminOrderEditor,
} from "@/hooks/admin/useAdminOrderEditor";

type AdminOrderEditorProps = AdminOrderEditorInitialData;

export default function AdminOrderEditor(props: AdminOrderEditorProps) {
  const editor = useAdminOrderEditor(props);

  return (
    <div className="space-y-8">
      {editor.hasUnsavedChanges && (
        <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-900">
          Nicht gespeicherte Änderungen.
        </p>
      )}
      {editor.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p role="alert" className="text-sm font-medium text-red-700">Änderungen wurden nicht gespeichert. {editor.error}</p>
        </div>
      )}

      {editor.success && !editor.hasUnsavedChanges && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-800">{editor.success}</p>
        </div>
      )}

      <OrderEditCard
        status={editor.status}
        min={editor.min}
        max={editor.max}
        saving={editor.saving}
        onStatusChange={editor.setStatus}
        onMinChange={editor.setMin}
        onMaxChange={editor.setMax}
        onSave={editor.saveOrderDetails}
      />

      <CustomerCard
        customerName={editor.customerName}
        customerEmail={editor.customerEmail}
        customerPhone={editor.customerPhone}
        customerPlz={editor.customerPlz}
        customerLocation={editor.customerLocation}
        editing={editor.editingCustomer}
        saving={editor.saving}
        onCustomerNameChange={editor.setCustomerName}
        onCustomerEmailChange={editor.setCustomerEmail}
        onCustomerPhoneChange={editor.setCustomerPhone}
        onCustomerPlzChange={editor.setCustomerPlz}
        onCustomerLocationChange={editor.setCustomerLocation}
        onEdit={() => editor.setEditingCustomer(true)}
        onCancel={editor.cancelCustomerEditing}
        onSave={editor.saveCustomer}
        onCopyError={editor.setError}
      />

      <ProjectEditCard
        subject={editor.subject}
        description={editor.description}
        editing={editor.editingProject}
        saving={editor.saving}
        onSubjectChange={editor.setSubject}
        onDescriptionChange={editor.setDescription}
        onEdit={() => editor.setEditingProject(true)}
        onCancel={editor.cancelProjectEditing}
        onSave={editor.saveProject}
      />

      <AdminNotesCard
        value={editor.adminNotes}
        saving={editor.saving}
        onChange={editor.setAdminNotes}
        onSave={editor.saveNotes}
      />
    </div>
  );
}
