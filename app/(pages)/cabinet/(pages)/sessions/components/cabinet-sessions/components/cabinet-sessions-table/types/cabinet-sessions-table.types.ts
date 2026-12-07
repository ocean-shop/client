import type { UserSessionView } from "../../../../../types/sessions.types";

export type CabinetSessionsTableProps = {
  sessions: UserSessionView[];
  hasOthers: boolean;
  onRevoke: (session: UserSessionView) => void;
  disabled?: boolean;
};
