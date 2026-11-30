import { Button as BaseButton } from "@base-ui/react/button";
import type { ReactNode } from "react";
import { useDelayedPending } from "@hooks/useDelayedPending";
import styles from "./Button.module.css";

type Props = Omit<BaseButton.Props, "className"> & {
  variant?: "primary" | "secondary";
  icon?: ReactNode;
  pending?: boolean;
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  type = "button",
  icon,
  pending = false,
  fullWidth = false,
  disabled,
  children,
  ...props
}: Props) {
  const showSpinner = useDelayedPending(pending);
  const classes = [
    styles.button,
    styles[variant],
    fullWidth && styles.fullWidth,
    showSpinner && styles.pending,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <BaseButton
      type={type}
      className={classes}
      disabled={disabled || pending}
      focusableWhenDisabled={pending}
      aria-busy={pending || undefined}
      {...props}
    >
      <span className={styles.content}>
        {icon && (
          <span className={styles.icon} aria-hidden>
            {icon}
          </span>
        )}
        {children}
      </span>
      {showSpinner && (
        <span className={styles.spinner} aria-hidden>
          <span className={styles.arc} />
        </span>
      )}
    </BaseButton>
  );
}
