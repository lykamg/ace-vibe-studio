"use client";

import { useCallback, useState } from "react";
import { AddEvaluateeForm } from "@/components/dashboard/AddEvaluateeForm";
import { Modal } from "@/components/ui/Modal";

export const AddEvaluateeButton = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const openDialog = useCallback(() => setIsDialogOpen(true), []);
  const closeDialog = useCallback(() => setIsDialogOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="ace-button-primary"
      >
        <span aria-hidden="true">+</span>
        Add New Evaluatee
      </button>
      <Modal
        isOpen={isDialogOpen}
        onClose={closeDialog}
        title="Add a new evaluatee"
      >
        <p className="mb-4 text-xs text-ace-muted">
          A new record will be created in your Airtable Evaluatees table.
        </p>
        <AddEvaluateeForm onSuccess={closeDialog} />
      </Modal>
    </>
  );
};
