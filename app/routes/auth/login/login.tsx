import { getFormProps, getInputProps, useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { data, Form, useNavigation } from "react-router";
import { createUserSession, requireAnonymous } from "@auth/session.server";
import { Button } from "@components/Button/Button";
import { verifyCredentials } from "@domain/.server/account";
import { normalizeEmail } from "@domain/email";
import { loginSchema } from "@domain/login";
import { useDelayedPending } from "@hooks/useDelayedPending";
import { APP_NAME } from "@lib/app";
import type { Route } from "./+types/login";

export function meta(_: Route.MetaArgs) {
  return [{ title: `Log in · ${APP_NAME}` }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAnonymous(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  await requireAnonymous(request);
  const formData = await request.formData();

  const submission = parseWithZod(formData, { schema: loginSchema });

  if (submission.status !== "success") {
    return data(submission.reply(), {
      status: submission.status === "error" ? 400 : 200,
    });
  }

  const { email, password } = submission.value;
  const credentials = await verifyCredentials(normalizeEmail(email), password);

  if (!credentials) {
    return data(submission.reply({ formErrors: ["Invalid email or password."] }), { status: 400 });
  }

  const redirectTo = new URL(request.url).searchParams.get("redirectTo");
  return createUserSession(credentials.userId, safeRedirect(redirectTo));
}

function safeRedirect(to: string | null): string {
  if (to && to.startsWith("/") && !to.startsWith("//")) {
    return to;
  }
  return "/";
}

export default function Login({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const submitting = navigation.state !== "idle";
  const pending = useDelayedPending(submitting);

  const [form, fields] = useForm({
    lastResult: actionData,
    shouldValidate: "onBlur",
    shouldRevalidate: "onInput",
    onValidate({ formData }) {
      return parseWithZod(formData, { schema: loginSchema });
    },
  });

  return (
    <>
      <h1>Log in</h1>

      <Form method="post" {...getFormProps(form)} noValidate>
        <div>
          <label htmlFor={fields.email.id}>Email</label>
          <input {...getInputProps(fields.email, { type: "email" })} autoComplete="email" />
          <p id={fields.email.errorId}>{fields.email.errors?.[0]}</p>
        </div>

        <div>
          <label htmlFor={fields.password.id}>Password</label>
          <input
            {...getInputProps(fields.password, { type: "password" })}
            autoComplete="current-password"
          />
          <p id={fields.password.errorId}>{fields.password.errors?.[0]}</p>
        </div>

        <p id={form.errorId}>{form.errors?.[0]}</p>

        <Button type="submit" disabled={submitting}>
          {pending ? "Logging in…" : "Log in"}
        </Button>
      </Form>
    </>
  );
}
