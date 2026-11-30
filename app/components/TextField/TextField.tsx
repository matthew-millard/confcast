import { Field } from "@base-ui/react/field";
import styles from "./TextField.module.css";

type Props = Omit<Field.Control.Props, "className"> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ label, hint, error, disabled, ...props }: Props) {
  return (
    <Field.Root className={styles.field} invalid={Boolean(error)} disabled={disabled}>
      <Field.Label className={styles.label}>{label}</Field.Label>
      {hint && <Field.Description className={styles.hint}>{hint}</Field.Description>}
      <Field.Control className={styles.input} {...props} />
      <div className={styles.errorSlot}>
        {error && (
          <Field.Error className={styles.error} match>
            {error}
          </Field.Error>
        )}
      </div>
    </Field.Root>
  );
}
