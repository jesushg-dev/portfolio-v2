"use client";

import type { FC } from "react";
import { XCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useBodyOverlayLock } from "@/hooks/use-body-overlay-lock";

import { SkillDetailView } from "./skill-detail-view";
import { SKILL_MODAL_SIZE_CLASS } from "./skill-modal.constants";
import type { SkillDetailType } from "@/utils/interfaces/types";

interface SkillModalProps {
  skillSlug: string;
  onClose: () => void;
  initialData: SkillDetailType;
}

const SkillModal: FC<SkillModalProps> = ({
  skillSlug,
  onClose,
  initialData,
}) => {
  const t = useTranslations("main.skills");
  useBodyOverlayLock(true);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className={`${SKILL_MODAL_SIZE_CLASS} border-border/40 bg-card text-card-foreground z-100 flex w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl border p-0 shadow-2xl sm:max-w-xl`}
      >
        <DialogTitle className="sr-only">{initialData.title}</DialogTitle>
        <section className="relative flex min-h-0 flex-col overflow-hidden px-6 pt-6 pb-4 sm:px-7">
          <button
            type="button"
            title={t("modal.close")}
            aria-label={t("modal.close")}
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-2 right-2 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <XCircle className="size-6" aria-hidden="true" />
          </button>
          <SkillDetailView skillSlug={skillSlug} initialData={initialData} />
        </section>
      </DialogContent>
    </Dialog>
  );
};

export default SkillModal;
