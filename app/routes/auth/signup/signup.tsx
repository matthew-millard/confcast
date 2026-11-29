import { getFormProps, getInputProps, useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { data, Form, useNavigation } from "react-router";
import { z } from "zod";
import { createUserSession, requireAnonymous } from "@auth/session.server";
import { Button } from "@components/Button/Button";
import { createAccount, findUserByEmail } from "@domain/.server/account";
import { normalizeEmail } from "@domain/email";
import { sendVerificationEmail } from "@domain/.server/email";
import { HONEYPOT_FIELD, signupSchema } from "@domain/signup";
import { checkSignupRateLimit } from "@domain/.server/rateLimit";
import { buildVerifyUrl, issueVerificationToken } from "@domain/.server/verification";
import { useDelayedPending } from "@hooks/useDelayedPending";
import { APP_NAME } from "@lib/app";
import type { Route } from "./+types/signup";

export function meta(_: Route.MetaArgs) {
  return [{ title: `Sign up · ${APP_NAME}` }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAnonymous(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  await requireAnonymous(request);
  const formData = await request.formData();

  const { allowed } = await checkSignupRateLimit(request);
  if (!allowed) {
    const submission = parseWithZod(formData, { schema: signupSchema });
    return data(
      submission.reply({ formErrors: ["Too many sign-up attempts. Try again in an hour."] }),
      { status: 429 },
    );
  }

  const submission = await parseWithZod(formData, {
    async: true,
    schema: signupSchema.transform(async (value, ctx) => {
      const existing = await findUserByEmail(normalizeEmail(value.email));
      if (existing) {
        ctx.addIssue({
          code: "custom",
          path: ["email"],
          message: "Email is already in use.",
        });
        return z.NEVER;
      }
      return value;
    }),
  });

  if (submission.status !== "success") {
    return data(submission.reply(), {
      status: submission.status === "error" ? 400 : 200,
    });
  }

  const { name, email, password } = submission.value;
  const normalizedEmail = normalizeEmail(email);
  const { userId } = await createAccount({
    name,
    email: normalizedEmail,
    password,
  });

  try {
    const token = await issueVerificationToken(userId);
    await sendVerificationEmail(normalizedEmail, buildVerifyUrl(token));
  } catch (error) {
    // Sign-up must not fail on a verification-email error: the account and
    // session already exist. Log and continue. TODO: report to Sentry.
    console.error(`[signup#action] verification email failed for user ${userId}:`, error);
  }

  return createUserSession(userId, "/");
}

export default function Signup({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const submitting = navigation.state !== "idle";
  const pending = useDelayedPending(submitting);

  const [form, fields] = useForm({
    lastResult: actionData,
    shouldValidate: "onBlur",
    shouldRevalidate: "onInput",
    onValidate({ formData }) {
      return parseWithZod(formData, { schema: signupSchema });
    },
  });

  return (
    <>
      <h1>Create your account</h1>

      <Form method="post" {...getFormProps(form)} noValidate>
        <div>
          <label htmlFor={fields.name.id}>Organization name</label>
          <input {...getInputProps(fields.name, { type: "text" })} autoComplete="organization" />
          <p id={fields.name.errorId}>{fields.name.errors?.[0]}</p>
        </div>

        <div>
          <label htmlFor={fields.email.id}>Email</label>
          <input {...getInputProps(fields.email, { type: "email" })} autoComplete="email" />
          <p id={fields.email.errorId}>{fields.email.errors?.[0]}</p>
        </div>

        <div>
          <label htmlFor={fields.password.id}>Password</label>
          <input
            {...getInputProps(fields.password, { type: "password" })}
            autoComplete="new-password"
          />
          <p id={fields.password.errorId}>{fields.password.errors?.[0]}</p>
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor={fields[HONEYPOT_FIELD].id}>Company</label>
          <input
            {...getInputProps(fields[HONEYPOT_FIELD], { type: "text" })}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <p id={form.errorId}>{form.errors?.[0]}</p>

        <Button type="submit" disabled={submitting}>
          {pending ? "Creating…" : "Create account"}
        </Button>
      </Form>
    </>
  );
}
