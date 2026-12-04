import type { UserSessionView } from "../../../../../types/sessions.types";

export type CabinetSessionCardProps = {
  session: UserSessionView;
  onRevoke: () => void;
  disabled?: boolean;
};
