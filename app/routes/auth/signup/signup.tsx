import { getFormProps, getInputProps, useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { data, Form, useNavigation } from "react-router";
import { z } from "zod";
import { createUserSession, requireAnonymous } from "@auth/session.server";
import { Button } from "@components/Button/Button";
import { Stack } from "@components/Stack/Stack";
import { TextField } from "@components/TextField/TextField";
import { createAccount, findUserByEmail } from "@domain/.server/account";
import { normalizeEmail } from "@domain/email";
import { sendVerificationEmail } from "@domain/.server/email";
import { HONEYPOT_FIELD, signupSchema } from "@domain/signup";
import { checkSignupRateLimit } from "@domain/.server/rateLimit";
import { buildVerifyUrl, issueVerificationToken } from "@domain/.server/verification";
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
        <Stack gap="sm">
          <TextField
            key={fields.name.key}
            label="Organization name"
            name={fields.name.name}
            defaultValue={fields.name.initialValue}
            error={fields.name.errors?.[0]}
            autoComplete="organization"
          />
          <TextField
            key={fields.email.key}
            label="Email"
            type="email"
            name={fields.email.name}
            defaultValue={fields.email.initialValue}
            error={fields.email.errors?.[0]}
            autoComplete="email"
          />
          <TextField
            key={fields.password.key}
            label="Password"
            type="password"
            name={fields.password.name}
            defaultValue={fields.password.initialValue}
            hint="At least 8 characters."
            error={fields.password.errors?.[0]}
            autoComplete="new-password"
          />
          <div className="honeypot" aria-hidden="true">
            <label htmlFor={fields[HONEYPOT_FIELD].id}>Company</label>
            <input
              {...getInputProps(fields[HONEYPOT_FIELD], { type: "text" })}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <Button type="submit" pending={submitting}>
            Create account
          </Button>
          <p id={form.errorId}>{form.errors?.[0]}</p>
        </Stack>
      </Form>
    </>
  );
}
