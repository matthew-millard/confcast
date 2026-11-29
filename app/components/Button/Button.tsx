import { Button as BaseButton } from "@base-ui/react/button";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

type Props = Omit<BaseButton.Props, "className"> & {
  variant?: "primary" | "secondary";
  icon?: ReactNode;
};

export function Button({ variant = "primary", type = "button", icon, children, ...props }: Props) {
  return (
    <BaseButton type={type} className={`${styles.button} ${styles[variant]}`} {...props}>
      {icon && (
        <span className={styles.icon} aria-hidden>
          {icon}
        </span>
      )}
      {children}
    </BaseButton>
  );
}
