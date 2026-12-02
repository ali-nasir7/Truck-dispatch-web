'use client';

import { useActionState } from 'react';
import { loginAction, type LoginState } from '../actions';

export function LoginForm({ csrf }: { csrf: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, { error: null });
  return (
    <form action={action} className="admin-form" noValidate>
      <input type="hidden" name="_csrf" value={csrf} />
      {state.error && <div className="admin-alert admin-alert--error" role="alert">{state.error}</div>}
      <label className="admin-field">
        <span>Username</span>
        <input name="username" type="text" autoComplete="username" required maxLength={100} autoFocus />
      </label>
      <label className="admin-field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required maxLength={200} />
      </label>
      <button className="admin-btn" type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
