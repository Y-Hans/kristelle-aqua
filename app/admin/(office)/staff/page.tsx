import { guard } from "@/lib/access";
import { Role } from "@/lib/common";
import { db } from "@/lib/db";
import { Form, Input } from "@/components/forms";
import { UserPlus } from "lucide-react";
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
      <div className="page-head">
        <div>
          <h1>Staff</h1>
          <p className="page-sub">Manage staff login accounts</p>
        </div>
      </div>
      <details className="add-panel" open={!staff.length}>
        <summary>
          <UserPlus size={16} />
          Add staff account
        </summary>
        <Form action="staff" label="Create account">
          <div className="grid2">
            <Input name="name" title="Name" />
            <Input title="Email" name="email" type="email" />
          </div>
          {password}
        </Form>
      </details>
      {!staff.length && <p className="page-sub">No active staff accounts.</p>}
      {staff.map((u) => (
        <details className="card" key={u.id}>
          <summary>
            <div className="summary-row">
              <div>
                <strong>{u.name}</strong>
                <p className="page-sub">{u.email}</p>
              </div>
              <span className="edit-chip">Manage</span>
            </div>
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
