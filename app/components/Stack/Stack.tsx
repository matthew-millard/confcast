import type { AriaAttributes, ReactNode } from "react";
import styles from "./Stack.module.css";

export type Gap = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

type Props = AriaAttributes & {
  gap: Gap;
  as?: "div" | "ul" | "ol";
  children?: ReactNode;
  id?: string;
  role?: string;
  testId?: string;
};

export function Stack({ gap, as: Element = "div", role, testId, ...props }: Props) {
  // Safari drops list semantics when list-style is none, so lists get role="list" back.
  const listRole = Element === "div" ? undefined : "list";

  return (
    <Element
      className={styles.stack}
      style={{ gap: `var(--gap-${gap})` }}
      role={role ?? listRole}
      data-testid={testId}
      {...props}
    />
  );
}
