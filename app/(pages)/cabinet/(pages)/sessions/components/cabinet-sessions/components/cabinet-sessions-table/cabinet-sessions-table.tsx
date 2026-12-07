import { SurfaceCard } from "@/app/ui/surface-card/surface-card";
import { CABINET_SESSIONS_NO_OTHERS_TEXT } from "../../constants/cabinet-sessions.constants";
import { CabinetSessionRow } from "./components/cabinet-session-row/cabinet-session-row";
import {
  CABINET_SESSIONS_TABLE_COLUMNS,
  CABINET_SESSIONS_TABLE_GRID_CLASS_NAME,
} from "./constants/cabinet-sessions-table.constants";
import type { CabinetSessionsTableProps } from "./types/cabinet-sessions-table.types";

/** Desktop layout: one row per session under a column header. */
export const CabinetSessionsTable = ({
  sessions,
  hasOthers,
  onRevoke,
  disabled,
}: CabinetSessionsTableProps) => {
  return (
    <SurfaceCard padding="none" className="hidden flex-col px-6 pb-2 pt-1 lg:flex">
      <div role="table">
        <div
          role="row"
          className={`${CABINET_SESSIONS_TABLE_GRID_CLASS_NAME} border-b border-border-soft pb-3 pt-3.5 text-xs font-semibold uppercase tracking-[.06em] text-muted-light`}
        >
          {CABINET_SESSIONS_TABLE_COLUMNS.map((column, index) => (
            <span key={index} role="columnheader">
              {column}
            </span>
          ))}
        </div>

        <div role="rowgroup" className="divide-y divide-surface">
          {sessions.map((session) => (
            <CabinetSessionRow
              key={session.id}
              session={session}
              onRevoke={() => onRevoke(session)}
              disabled={disabled}
            />
          ))}
        </div>
      </div>

      {!hasOthers && (
        <p className="border-t border-surface py-4 text-[13.5px] text-muted">
          {CABINET_SESSIONS_NO_OTHERS_TEXT}
        </p>
      )}
    </SurfaceCard>
  );
};
