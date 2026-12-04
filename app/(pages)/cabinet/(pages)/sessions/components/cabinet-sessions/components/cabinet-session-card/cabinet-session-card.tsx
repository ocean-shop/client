import { SurfaceCard } from "@/app/ui/surface-card/surface-card";
import { CabinetSessionDevice } from "../cabinet-session-device/cabinet-session-device";
import { CabinetSessionRevokeButton } from "../cabinet-session-revoke-button/cabinet-session-revoke-button";
import {
  buildCabinetSessionCardRevokeAriaLabel,
  CABINET_SESSION_CARD_CREATED_LABEL,
  CABINET_SESSION_CARD_DATE_TIME_SEPARATOR,
  CABINET_SESSION_CARD_EXPIRES_LABEL,
  CABINET_SESSION_CARD_HINT_CLASS_NAME,
  CABINET_SESSION_CARD_IP_LABEL,
  CABINET_SESSION_CARD_REVOKE_LABEL,
  CABINET_SESSION_CARD_ROW_CLASS_NAME,
  CABINET_SESSION_CARD_TERM_CLASS_NAME,
  CABINET_SESSION_CARD_VALUE_CLASS_NAME,
} from "./constants/cabinet-session-card.constants";
import type { CabinetSessionCardProps } from "./types/cabinet-session-card.types";

/** Mobile layout of one session: the device, its full user agent and the dates as a list. */
export const CabinetSessionCard = ({ session, onRevoke, disabled }: CabinetSessionCardProps) => {
  return (
    <SurfaceCard as="li" padding="none" className="flex flex-col gap-3 p-3.5">
      <CabinetSessionDevice device={session.device} isCurrent={session.isCurrent} />

      <span className="break-all rounded-[9px] bg-surface-soft px-2.5 py-2 font-mono text-[11.5px] leading-[1.45] text-muted-light">
        {session.userAgent}
      </span>

      <dl className="flex flex-col text-[13px]">
        <div className={CABINET_SESSION_CARD_ROW_CLASS_NAME}>
          <dt className={CABINET_SESSION_CARD_TERM_CLASS_NAME}>{CABINET_SESSION_CARD_IP_LABEL}</dt>
          <dd className={CABINET_SESSION_CARD_VALUE_CLASS_NAME}>
            <span className="break-all font-mono">{session.ipAddress}</span>
            {session.location && (
              <span className={CABINET_SESSION_CARD_HINT_CLASS_NAME}>{session.location}</span>
            )}
          </dd>
        </div>
        <div className={CABINET_SESSION_CARD_ROW_CLASS_NAME}>
          <dt className={CABINET_SESSION_CARD_TERM_CLASS_NAME}>
            {CABINET_SESSION_CARD_CREATED_LABEL}
          </dt>
          <dd className={CABINET_SESSION_CARD_VALUE_CLASS_NAME}>
            {session.created.date}
            {CABINET_SESSION_CARD_DATE_TIME_SEPARATOR}
            {session.created.time}
          </dd>
        </div>
        <div className={CABINET_SESSION_CARD_ROW_CLASS_NAME}>
          <dt className={CABINET_SESSION_CARD_TERM_CLASS_NAME}>
            {CABINET_SESSION_CARD_EXPIRES_LABEL}
          </dt>
          <dd className={CABINET_SESSION_CARD_VALUE_CLASS_NAME}>
            <span>
              {session.expires.date}
              {CABINET_SESSION_CARD_DATE_TIME_SEPARATOR}
              {session.expires.time}
            </span>
            <span className={CABINET_SESSION_CARD_HINT_CLASS_NAME}>{session.timeLeft}</span>
          </dd>
        </div>
      </dl>

      {!session.isCurrent && (
        <CabinetSessionRevokeButton
          size="block"
          onClick={onRevoke}
          disabled={disabled}
          ariaLabel={buildCabinetSessionCardRevokeAriaLabel(session.device.label)}
        >
          {CABINET_SESSION_CARD_REVOKE_LABEL}
        </CabinetSessionRevokeButton>
      )}
    </SurfaceCard>
  );
};
