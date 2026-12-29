"use client";
// components/fanlink/JoinBox.tsx
// Collects a listener's email and/or WhatsApp number for release alerts.
// Remembers per artist in localStorage so a returning listener is not asked again.

import { useEffect, useState } from "react";
import { joinArtist } from "@/api/fanlink";

const STORE_KEY = "yivera:following";
const FAN_APP_URL =
  process.env.NEXT_PUBLIC_FAN_APP_URL ?? "https://yivera.com";

type Channel = "email" | "whatsapp";
interface Followed {
  channels: Channel[];
  claimToken?: string | null;
  accountExists?: boolean;
  at: number;
}

function readStore(): Record<string, Followed> {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
  } catch {
    return {};
  }
}

interface Props {
  artistId: string;
  artistName: string;
  releaseSlug?: string;
}

export function JoinBox({ artistId, artistName, releaseSlug }: Props) {
  const [ready, setReady] = useState(false);
  const [followed, setFollowed] = useState<Followed | null>(null);
  const [channels, setChannels] = useState<Channel[]>(["email"]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reading browser storage must happen after mount.
    setFollowed(readStore()[artistId] ?? null);
    setReady(true);
  }, [artistId]);

  if (!ready) return null;

  const toggle = (c: Channel) =>
    setChannels((cur) =>
      cur.includes(c)
        ? cur.length > 1
          ? cur.filter((x) => x !== c)
          : cur
        : [...cur, c],
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setError("Please tick the box to agree to receive updates.");
      return;
    }
    setBusy(true);
    try {
      const res = await joinArtist({
        releaseSlug,
        artistId,
        email: channels.includes("email") ? email.trim() : undefined,
        phone: channels.includes("whatsapp")
          ? phone.replace(/[\s()-]/g, "")
          : undefined,
        consent: true,
      });
      const entry: Followed = {
        channels: res.channels,
        claimToken: res.claimToken,
        accountExists: res.accountExists,
        at: Date.now(),
      };
      const all = readStore();
      all[artistId] = entry;
      localStorage.setItem(STORE_KEY, JSON.stringify(all));
      setFollowed(entry);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Could not join right now. Please try again.";
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const card =
    "w-full rounded-2xl border border-white/10 bg-[#111111]/90 backdrop-blur-md p-5 text-white font-work-sans";

  if (followed) {
    const signupUrl = followed.claimToken
      ? `${FAN_APP_URL}/artist-profile/auth/signup?claim=${encodeURIComponent(followed.claimToken)}`
      : followed.accountExists
        ? `${FAN_APP_URL}/artist-profile/auth/signin`
        : null;
    return (
      <section className={card} data-testid="join-following">
        <h3 className="text-lg font-medium">You&apos;re following {artistName}</h3>
        <p className="text-white/60 text-sm mt-1">
          We&apos;ll let you know by {followed.channels.join(" and ")} 24 hours
          before new music drops and again on release day.
        </p>
        {signupUrl && (
          <a
            href={signupUrl}
            className="inline-block mt-3 rounded-lg bg-white text-black px-4 py-2 text-sm font-medium"
          >
            {followed.claimToken
              ? "Create your fan account (set a password)"
              : "Log in to your fan account"}
          </a>
        )}
      </section>
    );
  }

  const tab = (c: Channel, label: string) => (
    <button
      type="button"
      onClick={() => toggle(c)}
      aria-pressed={channels.includes(c)}
      className={`flex-1 rounded-lg px-3 py-2 text-sm border transition ${
        channels.includes(c)
          ? "bg-white text-black border-white"
          : "border-white/20 text-white/70"
      }`}
    >
      {label}
    </button>
  );

  const input =
    "w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-white/50";

  return (
    <section className={card}>
      <h3 className="text-lg font-medium">Join {artistName}</h3>
      <p className="text-white/60 text-sm mt-1">
        Get notified about new music. Pick email, WhatsApp, or both.
      </p>
      <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
        <div className="flex gap-2">
          {tab("email", "Email")}
          {tab("whatsapp", "WhatsApp")}
        </div>
        {channels.includes("email") && (
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={input}
            aria-label="Email address"
          />
        )}
        {channels.includes("whatsapp") && (
          <input
            type="tel"
            required
            placeholder="+234 801 234 5678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={input}
            aria-label="WhatsApp number with country code"
          />
        )}
        <label className="flex gap-2 items-start text-xs text-white/60">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            I agree to receive release updates and marketing messages from{" "}
            {artistName} and Yivera by the channel(s) above. I can unsubscribe
            at any time.
          </span>
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-white text-black py-2 text-sm font-medium disabled:opacity-60"
        >
          {busy ? "Joining…" : "Join"}
        </button>
      </form>
    </section>
  );
}
