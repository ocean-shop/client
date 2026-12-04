import {
  buildCabinetSessionRevokeModalOthersText,
  CABINET_SESSION_REVOKE_MODAL_DEVICE_WORD_FORMS,
  CABINET_SESSION_REVOKE_MODAL_LOCALE,
  CABINET_SESSION_REVOKE_MODAL_ONE_TEXT,
} from "../constants/cabinet-session-revoke-modal.constants";
import type { CabinetSessionsTargetKind } from "../../../types/cabinet-sessions.types";

const pluralRules = new Intl.PluralRules(CABINET_SESSION_REVOKE_MODAL_LOCALE);

/** What the dialog warns about: one device, or how many will need to sign in again. */
export const buildCabinetSessionRevokeModalTextHelper = (
  kind: CabinetSessionsTargetKind,
  othersCount: number
): string => {
  if (kind === "one") return CABINET_SESSION_REVOKE_MODAL_ONE_TEXT;

  const devices =
    CABINET_SESSION_REVOKE_MODAL_DEVICE_WORD_FORMS[pluralRules.select(othersCount)] ??
    CABINET_SESSION_REVOKE_MODAL_DEVICE_WORD_FORMS.other ??
    "";

  return buildCabinetSessionRevokeModalOthersText(othersCount, devices);
};
