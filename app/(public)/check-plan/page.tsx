"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Call } from "@/components/contact";
import { Form, Input } from "@/components/forms";
import { Button } from "@/components/ui/button";
import type { Result } from "@/lib/actions";

export default function CheckPlan() {
  const [plan, setPlan] = useState<Result["plan"]>();

  return (
    <div className="wrap section narrow stack wide">
      <Link href="/plans" className="inline-flex items-center gap-2 self-start">
        <ArrowLeft size={18} aria-hidden /> Back to plans
      </Link>
      <h1>Check your plan</h1>
      {plan === undefined ? (
        <Form
          className="card"
          action="lookup"
          label="Check plan"
          onDone={(result) => setPlan(result.plan)}
        >
          <p>
            Enter the mobile number registered with us and your machine’s serial
            number to check your coverage.
          </p>
          <input type="hidden" name="purpose" value="status" />
          <Input
            name="phone"
            title="Mobile number"
            type="tel"
            autoComplete="tel"
            placeholder="10-digit number"
          />
          <Input
            name="serial"
            title="Machine serial number"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={200}
          />
        </Form>
      ) : (
        <div className="card stack">
          <div className="stack" role="status">
            {plan ? (
              <>
                <div className="between">
                  <h2>{plan.name}</h2>
                  <span className={plan.active ? "pill green" : "pill red"}>
                    {plan.active ? "Active" : "Expired"}
                  </span>
                </div>
                <p>Start date · {plan.start}</p>
                {plan.active ? (
                  <div className="note row">
                    <ShieldCheck aria-hidden /> Covered through {plan.end}
                  </div>
                ) : (
                  <p>
                    Your plan expired on {plan.end}. There is no active coverage
                    for this machine.
                  </p>
                )}
              </>
            ) : (
              <>
                <h2>No active plan</h2>
                <p>Explore annual maintenance options for this machine.</p>
              </>
            )}
          </div>
          <Button asChild>
            <Link href={plan?.active ? "/book" : "/plans"}>
              {plan?.active ? "Book service" : "View plans"}
            </Link>
          </Button>
          <Button variant="outline" onClick={() => setPlan(undefined)}>
            Check another machine
          </Button>
        </div>
      )}
      <div className="row">
        <p>Need help finding your serial number?</p>
        <Call />
      </div>
    </div>
  );
}
