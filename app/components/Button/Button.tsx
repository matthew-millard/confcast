import { Button as BaseButton } from "@base-ui/react/button";
import styles from "./Button.module.css";

type Props = Omit<BaseButton.Props, "className"> & {
  variant?: "primary" | "secondary";
};

export function Button({ variant = "primary", type = "button", ...props }: Props) {
  return <BaseButton type={type} className={`${styles.button} ${styles[variant]}`} {...props} />;
}
