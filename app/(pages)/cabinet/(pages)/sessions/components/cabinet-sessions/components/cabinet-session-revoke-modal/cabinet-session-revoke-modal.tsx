"use client";

import { FormActions } from "@/app/ui/form-actions/form-actions";
import { Modal } from "@/app/ui/modal/modal";
import { CabinetSessionDevice } from "../cabinet-session-device/cabinet-session-device";
import {
  CABINET_SESSION_REVOKE_MODAL_CANCEL_LABEL,
  CABINET_SESSION_REVOKE_MODAL_CONFIRM_LABEL,
  CABINET_SESSION_REVOKE_MODAL_FOOTER_CLASS_NAME,
  CABINET_SESSION_REVOKE_MODAL_SINCE_PREFIX,
  CABINET_SESSION_REVOKE_MODAL_SUMMARY_SEPARATOR,
  CABINET_SESSION_REVOKE_MODAL_TITLES,
} from "./constants/cabinet-session-revoke-modal.constants";
import { buildCabinetSessionRevokeModalTextHelper } from "./helpers/build-cabinet-session-revoke-modal-text";
import type { CabinetSessionRevokeModalProps } from "./types/cabinet-session-revoke-modal.types";

/**
 * Asks before signing devices out. A centred dialog on desktop and a bottom sheet on phones,
 * both from the shared `Modal`.
 */
export const CabinetSessionRevokeModal = ({
  target,
  othersCount,
  isOpen,
  isPending,
  onClose,
  onConfirm,
}: CabinetSessionRevokeModalProps) => {
  const kind = target?.kind ?? "one";
  const session = target?.kind === "one" ? target.session : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={CABINET_SESSION_REVOKE_MODAL_TITLES[kind]}
      footer={
        <FormActions
          cancelLabel={CABINET_SESSION_REVOKE_MODAL_CANCEL_LABEL}
          confirmLabel={CABINET_SESSION_REVOKE_MODAL_CONFIRM_LABEL}
          onCancel={onClose}
          onConfirm={onConfirm}
          disabled={isPending}
          isDestructive
          className={CABINET_SESSION_REVOKE_MODAL_FOOTER_CLASS_NAME}
        />
      }
    >
      <div className="flex flex-col gap-3.5 py-4">
        <p className="text-sm leading-[1.55] text-muted">
          {buildCabinetSessionRevokeModalTextHelper(kind, othersCount)}
        </p>

        {session && (
          <div className="rounded-xl bg-surface-soft px-3.5 py-3">
            <CabinetSessionDevice device={session.device}>
              <span className="text-[12.5px] text-muted-light">
                <span className="font-mono">{session.ipAddress}</span>
                {session.location &&
                  `${CABINET_SESSION_REVOKE_MODAL_SUMMARY_SEPARATOR}${session.location}`}
                {`${CABINET_SESSION_REVOKE_MODAL_SUMMARY_SEPARATOR}${CABINET_SESSION_REVOKE_MODAL_SINCE_PREFIX} ${session.created.date}`}
              </span>
            </CabinetSessionDevice>
          </div>
        )}
      </div>
    </Modal>
  );
};
