import type { CabinetSessionsTarget } from "../../../types/cabinet-sessions.types";

export type CabinetSessionRevokeModalProps = {
  target: CabinetSessionsTarget | null;
  /** How many sessions "Розлогінити всі інші" would end. */
  othersCount: number;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
};
