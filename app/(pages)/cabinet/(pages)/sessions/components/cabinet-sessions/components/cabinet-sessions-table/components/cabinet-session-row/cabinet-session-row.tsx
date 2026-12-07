import { CabinetSessionDevice } from "../../../cabinet-session-device/cabinet-session-device";
import { CabinetSessionRevokeButton } from "../../../cabinet-session-revoke-button/cabinet-session-revoke-button";
import { CABINET_SESSIONS_TABLE_GRID_CLASS_NAME } from "../../constants/cabinet-sessions-table.constants";
import {
  buildCabinetSessionRowRevokeAriaLabel,
  CABINET_SESSION_ROW_PRIMARY_CLASS_NAME,
  CABINET_SESSION_ROW_REVOKE_LABEL,
  CABINET_SESSION_ROW_SECONDARY_CLASS_NAME,
  CABINET_SESSION_ROW_SELF_LABEL,
  CABINET_SESSION_ROW_TIME_SEPARATOR,
} from "./constants/cabinet-session-row.constants";
import type { CabinetSessionRowProps } from "./types/cabinet-session-row.types";

/** One session in the desktop table; the user's own session has no logout button. */
export const CabinetSessionRow = ({ session, onRevoke, disabled }: CabinetSessionRowProps) => {
  return (
    <div role="row" className={`${CABINET_SESSIONS_TABLE_GRID_CLASS_NAME} py-4`}>
      <div role="cell" className="min-w-0">
        <CabinetSessionDevice device={session.device} isCurrent={session.isCurrent}>
          <span
            title={session.userAgent}
            className="line-clamp-2 break-all font-mono text-[11.5px] leading-[1.45] text-muted-light"
          >
            {session.userAgent}
          </span>
        </CabinetSessionDevice>
      </div>

      <div role="cell" className="flex min-w-0 flex-col gap-[3px]">
        <span className="break-all font-mono text-[13px] font-medium text-foreground">
          {session.ipAddress}
        </span>
        {session.location && (
          <span className={CABINET_SESSION_ROW_SECONDARY_CLASS_NAME}>{session.location}</span>
        )}
      </div>

      <div role="cell" className="flex flex-col gap-[3px]">
        <span className={CABINET_SESSION_ROW_PRIMARY_CLASS_NAME}>{session.created.date}</span>
        <span className={CABINET_SESSION_ROW_SECONDARY_CLASS_NAME}>{session.created.time}</span>
      </div>

      <div role="cell" className="flex flex-col gap-[3px]">
        <span className={CABINET_SESSION_ROW_PRIMARY_CLASS_NAME}>{session.expires.date}</span>
        <span className={CABINET_SESSION_ROW_SECONDARY_CLASS_NAME}>
          {session.expires.time}
          {CABINET_SESSION_ROW_TIME_SEPARATOR}
          {session.timeLeft}
        </span>
      </div>

      <div role="cell" className="flex justify-end">
        {session.isCurrent ? (
          <span className="text-[13px] text-muted-light">{CABINET_SESSION_ROW_SELF_LABEL}</span>
        ) : (
          <CabinetSessionRevokeButton
            size="sm"
            onClick={onRevoke}
            disabled={disabled}
            ariaLabel={buildCabinetSessionRowRevokeAriaLabel(session.device.label)}
          >
            {CABINET_SESSION_ROW_REVOKE_LABEL}
          </CabinetSessionRevokeButton>
        )}
      </div>
    </div>
  );
};
