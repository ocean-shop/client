import type { UserSessionView } from "../../../../../../../types/sessions.types";

export type CabinetSessionRowProps = {
  session: UserSessionView;
  onRevoke: () => void;
  disabled?: boolean;
};
