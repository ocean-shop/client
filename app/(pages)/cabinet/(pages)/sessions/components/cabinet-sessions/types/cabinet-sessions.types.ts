import type { UserSessionView } from "../../../types/sessions.types";

export type CabinetSessionsProps = {
  sessions: UserSessionView[];
};

/** What the confirm dialog is about to end: one session or every one but the current. */
export type CabinetSessionsTarget = { kind: "one"; session: UserSessionView } | { kind: "others" };

export type CabinetSessionsTargetKind = CabinetSessionsTarget["kind"];
