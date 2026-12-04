export type CabinetSessionRevokeButtonSize = "sm" | "md" | "block";

export type CabinetSessionRevokeButtonProps = {
  size: CabinetSessionRevokeButtonSize;
  onClick: () => void;
  disabled?: boolean;
  /** Names the session for screen readers when the visible label alone is ambiguous. */
  ariaLabel?: string;
  className?: string;
  children: React.ReactNode;
};
