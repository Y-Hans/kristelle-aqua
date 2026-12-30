"use client";
import { useState } from "react";
import { sendPhoneOtp, verifyPhoneOtp } from "@/lib/actions";
import { Button } from "./ui/button";
import { Input } from "./forms";

export function OtpOnboarding({
  initialPhone = "",
  name,
}: {
  initialPhone?: string;
  name: string;
}) {
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const data = new FormData();
    data.set("phone", phone);
    try {
      const r = await sendPhoneOtp(data);
      if (r.error) setError(r.error);
      else {
        setOtpSent(true);
        setMessage(r.message || "OTP sent.");
      }
    } catch {
      setError("Could not send OTP right now.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData();
    data.set("phone", phone);
    data.set("otp", otp);
    data.set("address", address);
    try {
      const r = await verifyPhoneOtp(data);
      if (r.error) setError(r.error);
      else if (r.url) window.location.assign(r.url);
    } catch {
      setError("Could not verify OTP right now.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card stack">
      <h1>Verify your mobile number</h1>
      <p>
        Hi <strong>{name}</strong> — verify your 10-digit phone number with OTP
        to link any existing service history or start your new account.
      </p>

      {!otpSent ? (
        <form className="stack" onSubmit={handleSend}>
          <Input
            title="Mobile number"
            name="phone"
            type="tel"
            inputMode="tel"
            placeholder="10-digit number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            title="Address (optional, for new customers)"
            name="address"
            required={false}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <Button disabled={busy}>{busy ? "Sending OTP…" : "Send OTP"}</Button>
        </form>
      ) : (
        <form className="stack" onSubmit={handleVerify}>
          <div className="note">
            <strong>+91 {phone}</strong>{" "}
            <button
              type="button"
              className="clear-link"
              onClick={() => {
                setOtpSent(false);
                setOtp("");
                setError("");
                setMessage("");
              }}
            >
              Change number
            </button>
          </div>
          {message && <p role="status">{message}</p>}
          <Input
            title="Enter 6-digit OTP"
            name="otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="••••••"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <Button disabled={busy || otp.length !== 6}>
            {busy ? "Verifying…" : "Verify & Continue"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => handleSend()}
          >
            Resend OTP
          </Button>
        </form>
      )}
    </div>
  );
}
