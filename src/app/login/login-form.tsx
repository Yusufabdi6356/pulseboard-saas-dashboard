"use client";

import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import { login, type LoginState } from "@/app/actions";
import { PILL_PRIMARY } from "@/components/page-header";

export function LoginForm({ next, email, password }: { next: string; email: string; password: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-6 space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="block font-bold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={email}
          className="mt-1.5 min-h-11 w-full rounded-full border border-line-strong bg-surface px-4 outline-none focus:border-brand focus-visible:outline-2"
        />
      </div>
      <div>
        <label htmlFor="password" className="block font-bold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          defaultValue={password}
          aria-describedby={state.error ? "login-error" : undefined}
          className="mt-1.5 min-h-11 w-full rounded-full border border-line-strong bg-surface px-4 outline-none focus:border-brand focus-visible:outline-2"
        />
      </div>
      {state.error && (
        <p id="login-error" role="alert" className="text-[13px] font-semibold text-bad">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${PILL_PRIMARY} w-full`}>
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
