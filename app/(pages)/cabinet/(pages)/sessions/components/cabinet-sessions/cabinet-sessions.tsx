"use client";

import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import { SuccessMessage } from "@/app/ui/success-message/success-message";
import { SurfaceCard } from "@/app/ui/surface-card/surface-card";
import { CabinetPageHeader } from "../../../../components/cabinet-page-header/cabinet-page-header";
import { CabinetSessionCard } from "./components/cabinet-session-card/cabinet-session-card";
import { CabinetSessionRevokeButton } from "./components/cabinet-session-revoke-button/cabinet-session-revoke-button";
import { CabinetSessionRevokeModal } from "./components/cabinet-session-revoke-modal/cabinet-session-revoke-modal";
import { CabinetSessionsTable } from "./components/cabinet-sessions-table/cabinet-sessions-table";
import {
  buildCabinetSessionsRevokeOthersLabel,
  CABINET_SESSIONS_NO_OTHERS_TEXT,
  CABINET_SESSIONS_NOTE_ICON,
  CABINET_SESSIONS_NOTE_TEXT,
  CABINET_SESSIONS_TEXT_PREFIX,
  CABINET_SESSIONS_TEXT_SEPARATOR,
  CABINET_SESSIONS_TITLE,
} from "./constants/cabinet-sessions.constants";
import { formatCabinetSessionsCountHelper } from "./helpers/format-cabinet-sessions-count";
import { useCabinetSessions } from "./hooks/use-cabinet-sessions";
import type { CabinetSessionsProps } from "./types/cabinet-sessions.types";

/**
 * Devices signed in to the account: a table on desktop, cards on phones. Any session but the
 * current one can be ended, one by one or all at once.
 */
export const CabinetSessions = ({ sessions }: CabinetSessionsProps) => {
  const {
    target,
    isConfirmOpen,
    isPending,
    statusMessage,
    handleRevokeOpen,
    handleRevokeOthersOpen,
    handleConfirmClose,
    handleConfirm,
  } = useCabinetSessions();

  const othersCount = sessions.filter((session) => !session.isCurrent).length;
  const hasOthers = othersCount > 0;
  const revokeOthersLabel = buildCabinetSessionsRevokeOthersLabel(othersCount);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-5">
        <CabinetPageHeader
          title={CABINET_SESSIONS_TITLE}
          text={`${CABINET_SESSIONS_TEXT_PREFIX}${CABINET_SESSIONS_TEXT_SEPARATOR}${formatCabinetSessionsCountHelper(sessions.length)}`}
          isTextAlwaysVisible
        />

        {hasOthers && (
          <CabinetSessionRevokeButton
            size="md"
            onClick={handleRevokeOthersOpen}
            disabled={isPending}
            className="max-lg:hidden"
          >
            {revokeOthersLabel}
          </CabinetSessionRevokeButton>
        )}
      </div>

      {statusMessage && <SuccessMessage>{statusMessage}</SuccessMessage>}

      <CabinetSessionsTable
        sessions={sessions}
        hasOthers={hasOthers}
        onRevoke={handleRevokeOpen}
        disabled={isPending}
      />

      <ul className="flex flex-col gap-3 lg:hidden">
        {sessions.map((session) => (
          <CabinetSessionCard
            key={session.id}
            session={session}
            onRevoke={() => handleRevokeOpen(session)}
            disabled={isPending}
          />
        ))}
      </ul>

      {hasOthers ? (
        <CabinetSessionRevokeButton
          size="block"
          onClick={handleRevokeOthersOpen}
          disabled={isPending}
          className="lg:hidden"
        >
          {revokeOthersLabel}
        </CabinetSessionRevokeButton>
      ) : (
        <SurfaceCard padding="none" className="p-3.5 lg:hidden">
          <p className="text-[13.5px] leading-normal text-muted">
            {CABINET_SESSIONS_NO_OTHERS_TEXT}
          </p>
        </SurfaceCard>
      )}

      <SurfaceCard padding="none" className="flex items-start gap-2.5 px-4 py-3.5">
        <MaterialIcon name={CABINET_SESSIONS_NOTE_ICON} className="flex-none text-xl text-accent" />
        <p className="text-[13.5px] leading-[1.55] text-muted">{CABINET_SESSIONS_NOTE_TEXT}</p>
      </SurfaceCard>

      <CabinetSessionRevokeModal
        target={target}
        othersCount={othersCount}
        isOpen={isConfirmOpen}
        isPending={isPending}
        onClose={handleConfirmClose}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
