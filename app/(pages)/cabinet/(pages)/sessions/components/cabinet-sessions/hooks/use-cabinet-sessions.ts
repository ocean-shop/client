"use client";

import { useState } from "react";
import { runCabinetActionHelper } from "../../../../../helpers/run-cabinet-action";
import { revokeOtherUserSessionsAction } from "../../../actions/revoke-other-user-sessions";
import { revokeUserSessionAction } from "../../../actions/revoke-user-session";
import type { UserSessionView } from "../../../types/sessions.types";
import {
  buildCabinetSessionsRevokedOneMessage,
  CABINET_SESSIONS_ERROR_TOAST_TITLES,
  CABINET_SESSIONS_REVOKED_OTHERS_MESSAGE,
} from "../constants/cabinet-sessions.constants";
import type { CabinetSessionsTarget } from "../types/cabinet-sessions.types";

/**
 * What the confirm dialog is about to end and how the last change went. The target outlives the
 * dialog so its closing animation keeps showing the same session.
 */
export const useCabinetSessions = () => {
  const [target, setTarget] = useState<CabinetSessionsTarget | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const openConfirm = (nextTarget: CabinetSessionsTarget) => {
    setStatusMessage(null);
    setTarget(nextTarget);
    setIsConfirmOpen(true);
  };

  const handleRevokeOpen = (session: UserSessionView) => {
    openConfirm({ kind: "one", session });
  };

  const handleRevokeOthersOpen = () => {
    openConfirm({ kind: "others" });
  };

  const handleConfirmClose = () => {
    if (!isPending) setIsConfirmOpen(false);
  };

  const handleConfirm = async () => {
    if (!target || isPending) return;

    setIsPending(true);

    const isDone = await runCabinetActionHelper(
      target.kind === "one"
        ? () => revokeUserSessionAction(target.session.id)
        : revokeOtherUserSessionsAction,
      CABINET_SESSIONS_ERROR_TOAST_TITLES[target.kind]
    );

    setIsPending(false);

    if (!isDone) return;

    setIsConfirmOpen(false);
    setStatusMessage(
      target.kind === "one"
        ? buildCabinetSessionsRevokedOneMessage(target.session.device.label)
        : CABINET_SESSIONS_REVOKED_OTHERS_MESSAGE
    );
  };

  return {
    target,
    isConfirmOpen,
    isPending,
    statusMessage,
    handleRevokeOpen,
    handleRevokeOthersOpen,
    handleConfirmClose,
    handleConfirm,
  };
};
