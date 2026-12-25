"use client";
import { useState } from "react";
import { Form, Input } from "./forms";
import { Payment, free, label, rupees } from "@/lib/common";

export function StartContractForm({
  machineId,
  plans,
  defaultDate,
}: {
  machineId: string;
  plans: { id: string; name: string; price: number | null }[];
  defaultDate: string;
}) {
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const chosen = plans.find((p) => p.id === planId);
  const isFree = chosen?.id === free || chosen?.price === 0;
  const [payment, setPayment] = useState<string>(
    isFree ? Payment.COVERED : Payment.CASH,
  );

  return (
    <Form action="contract" id={machineId}>
      <label>
        Plan
        <select
          name="planId"
          value={planId}
          required
          onChange={(e) => {
            const nextId = e.target.value;
            setPlanId(nextId);
            const nextPlan = plans.find((p) => p.id === nextId);
            const nextFree = nextPlan?.id === free || nextPlan?.price === 0;
            setPayment(nextFree ? Payment.COVERED : Payment.CASH);
          }}
        >
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {rupees(p.price)}
            </option>
          ))}
        </select>
      </label>
      <Input
        title="Start date"
        type="date"
        name="date"
        max={defaultDate}
        defaultValue={defaultDate}
      />
      <label>
        Payment
        <select
          name="payment"
          value={payment}
          required
          onChange={(e) => setPayment(e.target.value)}
        >
          {Object.values(Payment).map((k) => (
            <option key={k} value={k}>
              {k === Payment.COVERED ? "₹0 covered" : label(k)}
            </option>
          ))}
        </select>
      </label>
    </Form>
  );
}
