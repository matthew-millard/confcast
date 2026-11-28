import { getFormProps, useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { data, Form, Link, useFetcher } from "react-router";
import { getUserId, requireUser } from "@auth/session.server";
import { isEmailVerified } from "@domain/account";
import { findUserById } from "@domain/.server/account";
import {
  RESEND_VERIFICATION_EMAIL_INTENT,
  resendVerificationSchema,
} from "@domain/resendVerification";
import { handleResendVerification } from "@domain/.server/resendVerification";
import { useDelayedPending } from "@hooks/useDelayedPending";
import { APP_NAME } from "@lib/app";
import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [{ title: APP_NAME }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const userId = await getUserId(request);
  const user = userId ? await findUserById(userId) : null;
  return { user: user ? { email: user.email, emailVerified: isEmailVerified(user) } : null };
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request);
  const formData = await request.formData();

  const submission = parseWithZod(formData, { schema: resendVerificationSchema });
  if (submission.status !== "success") {
    return data(submission.reply(), { status: 400 });
  }

  switch (submission.value.intent) {
    case RESEND_VERIFICATION_EMAIL_INTENT:
      return handleResendVerification({ user, submission });
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;

  return (
    <main>
      <h1>{APP_NAME}</h1>
      {user ? (
        <>
          <p>Logged in as {user.email}</p>
          {user.emailVerified ? null : <ResendVerificationEmail />}
          <Form method="post" action="/logout">
            <button type="submit">Log out</button>
          </Form>
        </>
      ) : (
        <p>
          <Link to="/login">Log in</Link> or <Link to="/signup">sign up</Link>
        </p>
      )}
    </main>
  );
}

function ResendVerificationEmail() {
  const fetcher = useFetcher<typeof action>();
  const sending = fetcher.state !== "idle";
  const pending = useDelayedPending(sending);
  const sent = !sending && fetcher.data?.status === "success";

  const [form, fields] = useForm({ lastResult: fetcher.data });

  return (
    <fetcher.Form method="post" {...getFormProps(form)}>
      <button
        type="submit"
        name="intent"
        value={RESEND_VERIFICATION_EMAIL_INTENT}
        disabled={sending || sent}
      >
        {pending ? "Sending" : sent ? "Email sent" : "Resend verification email"}
      </button>
      <p id={form.errorId}>{fields.intent.errors?.[0] ?? form.errors?.[0]}</p>
    </fetcher.Form>
  );
}
