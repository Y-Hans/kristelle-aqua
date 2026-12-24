import { guard } from "@/lib/access";
import { Role } from "@/lib/common";
import { db } from "@/lib/db";
import { Form, Input } from "@/components/forms";
export default async function Staff() {
  await guard(true);
  const staff = await db.user.findMany({
    where: { role: Role.STAFF, deletedAt: null },
  });
  const password = (
    <Input
      title="New password (12–72 characters)"
      name="password"
      type="password"
      minLength={12}
      maxLength={72}
      autoComplete="new-password"
    />
  );
  return (
    <div className="stack wide">
      <h1>Staff</h1>
      <Form action="staff" label="Create account" className="card">
        <Input name="name" title="Name" />
        <Input title="Email" name="email" type="email" />
        {password}
      </Form>
      {!staff.length && <p>No active staff accounts.</p>}
      {staff.map((u) => (
        <details className="card" key={u.id}>
          <summary>
            {u.name} · {u.email}
          </summary>
          <div className="stack">
            <Form id={u.id} action="reset" label="Reset password">
              {password}
            </Form>
            <Form action="disable" id={u.id} label="Disable account" danger />
          </div>
        </details>
      ))}
    </div>
  );
}
