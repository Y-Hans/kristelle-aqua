import { Form, Input } from "@/components/forms";
export default function Login() {
  return (
    <main className="wrap section login">
      <img src="/kristelle-aqua-logo.svg" alt="Kristelle Aqua" width="220" />
      <Form action="login" label="Sign in" className="card">
        <h1>Admin login</h1>
        <Input
          name="email"
          title="Email"
          type="email"
          autoComplete="username"
        />
        <Input
          name="password"
          title="Password"
          type="password"
          autoComplete="current-password"
        />
      </Form>
    </main>
  );
}
