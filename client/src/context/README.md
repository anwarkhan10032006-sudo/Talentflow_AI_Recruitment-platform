# context

## Purpose
Global React context providers that make cross-cutting state available to all components without prop-drilling.

## Contents

### `AuthContext.jsx`
Manages the authenticated user session for the entire application.

**State provided:**
- `user` — the current user object (from `/api/auth/me`), including `roles`, `activeRole`, and all profile data.
- `token` — the JWT string stored in `localStorage`.
- `loading` — `true` while the initial session is being restored from storage.

**Functions provided:**
- `login(credentials)` — calls `POST /api/auth/login`, stores token and user in `localStorage`.
- `logout()` — clears `localStorage` and resets all auth state.
- `switchRole(role)` — calls `PUT /api/auth/switch-role`, refreshes the user object, and redirects to the new portal.
- `updateUser(updates)` — merges partial user updates into local state without a full re-fetch.

**Session restoration:** On mount, `AuthContext` reads `token` and `user` from `localStorage` and validates the token by calling `GET /api/auth/me`. If the token is expired or invalid, the user is logged out automatically.

### `ThemeContext.jsx`
Manages light/dark colour scheme preference.

**State provided:**
- `theme` — `'light'` or `'dark'`.
- `toggleTheme()` — switches between themes and persists the preference in `localStorage`.

Applies the theme class to `document.documentElement`.

## How It Works

Both contexts are defined using `React.createContext()` and exported with a custom hook (`useAuth()`, `useTheme()`) that throws a descriptive error if used outside the provider.

Providers are mounted in `App.jsx` in this order:
```jsx
<ThemeProvider>
  <ToastProvider>
    <AuthProvider>
      {/* Router and Routes */}
    </AuthProvider>
  </ToastProvider>
</ThemeProvider>
```

## Important Notes

- `AuthContext` persists to `localStorage`, so sessions survive page refreshes.
- Never store raw passwords or sensitive data in context — only the JWT token and public user profile fields.
