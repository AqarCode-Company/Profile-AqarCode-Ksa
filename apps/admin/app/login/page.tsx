export default function LoginPage() {
  return (
    <main>
      <h1>Sign in</h1>
      <form action="/api/login" method="post">
        <p>
          <label>
            Email <input name="email" type="email" required autoComplete="username" />
          </label>
        </p>
        <p>
          <label>
            Password{" "}
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
        </p>
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}
