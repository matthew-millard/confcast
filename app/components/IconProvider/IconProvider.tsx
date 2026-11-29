import { IconContext } from "@phosphor-icons/react";
import type { ReactNode } from "react";

const iconDefaults = { weight: "bold", size: "1.25rem" } as const;

export function IconProvider({ children }: { children: ReactNode }) {
  return <IconContext.Provider value={iconDefaults}>{children}</IconContext.Provider>;
}
