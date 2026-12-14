"use client";

import { useState } from "react";

import DescriptionTipsModal from "./DescriptionTipsModal";

import type { AnfrageDraft } from "@/lib/anfrage/types";
import type { OrderFieldErrors } from "@/lib/form-validation/order";

type ProjectFieldsProps = {
  draft: AnfrageDraft;
  errors: OrderFieldErrors;

  onChange: (field: keyof AnfrageDraft, value: string) => void;
};

const baseInputClass =
  "w-full rounded-lg border px-4 py-3 text-slate-900 outline-none transition";

function getInputClass(hasError: boolean) {
  return `${baseInputClass} ${
    hasError
      ? "border-red-400 focus:border-red-500"
      : "border-slate-300 focus:border-slate-900"
  }`;
}

export default function ProjectFields({
  draft,
  errors,
  onChange,
}: ProjectFieldsProps) {
  const [showTips, setShowTips] = useState(false);

  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
        Ihr Projekt
      </p>

      <div className="mt-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <label
            className="text-sm font-semibold text-slate-900"
            htmlFor="description"
          >
            Was soll gemacht werden? *
          </label>

          <button
            type="button"
            onClick={() => setShowTips(true)}
            aria-haspopup="dialog"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.7-2.5 2-2.5 4" />
              <path d="M12 17h.01" />
            </svg>
            Tipps zur Beschreibung
          </button>
        </div>

        <textarea
          id="description"
          name="description"
          required
          rows={7}
          value={draft.description}
          onChange={(event) => onChange("description", event.target.value)}
          className={`${getInputClass(Boolean(errors.description))} resize-y`}
          placeholder="Beschreiben Sie bitte, welche Arbeiten durchgeführt werden sollen, welche Räume betroffen sind und weitere wichtige Details..."
        />

        {errors.description && (
          <p className="mt-2 text-sm font-medium text-red-600">
            {errors.description}
          </p>
        )}
      </div>

      {showTips && <DescriptionTipsModal onClose={() => setShowTips(false)} />}
    </>
  );
}
