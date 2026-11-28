import { data, Link } from "react-router";
import { getUserId } from "@auth/session.server";
import { consumeVerificationToken, type VerificationResult } from "@domain/.server/verification";
import { APP_NAME } from "@lib/app";
import type { Route } from "./+types/verify";

const HTTP_STATUS: Record<VerificationResult["status"], number> = {
  verified: 200,
  already_consumed: 200,
  expired: 410,
  invalid: 400,
};

export function meta(_: Route.MetaArgs) {
  return [{ title: `Verify email · ${APP_NAME}` }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const token = new URL(request.url).searchParams.get("token");
  const authenticated = (await getUserId(request)) !== null;

  const result: VerificationResult = token
    ? await consumeVerificationToken(token)
    : { status: "invalid" };

  return data({ status: result.status, authenticated }, { status: HTTP_STATUS[result.status] });
}

const COPY: Record<VerificationResult["status"], { heading: string; body: string }> = {
  verified: {
    heading: "You're all set",
    body: "Your email is confirmed.",
  },
  already_consumed: {
    heading: "Already confirmed",
    body: "This link has already been used and your email is verified.",
  },
  expired: {
    heading: "This link has expired",
    body: "Verification links last 72 hours. Log in to request a new one.",
  },
  invalid: {
    heading: "We couldn't verify that link",
    body: "The link may be incomplete or out of date. Open the email and try it again.",
  },
};

export default function Verify({ loaderData }: Route.ComponentProps) {
  const copy = COPY[loaderData.status];

  return (
    <>
      <h1>{copy.heading}</h1>
      <p>{copy.body}</p>
      {loaderData.authenticated ? <Link to="/">Continue</Link> : <Link to="/login">Log in</Link>}
    </>
  );
}
