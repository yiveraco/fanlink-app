"use client";
// components/fanlink/JoinBox.tsx
// Collects a listener's email and/or WhatsApp number for release alerts.
// Remembers per artist in localStorage so a returning listener is not asked again.

import { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { joinArtist } from "@/api/fanlink";

const STORE_KEY = "yivera:following";

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

type Channel = "email" | "whatsapp";
interface Followed {
  channels: Channel[];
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
    return (
      <section className={card} data-testid="join-following">
        <h3 className="text-lg font-medium">
          You&apos;re following {artistName}
        </h3>
        <p className="text-white/60 text-sm mt-1">
          We&apos;ll let you know by{" "}
          {followed.channels
            .map((c) => (c === "email" ? "email" : "WhatsApp"))
            .join(" and ")}{" "}
          when new music is on the way and when it drops.
        </p>
      </section>
    );
  }

  const tab = (c: Channel, label: string) => (
    <button
      type="button"
      onClick={() => toggle(c)}
      aria-pressed={channels.includes(c)}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm border transition ${
        channels.includes(c)
          ? "bg-white text-black border-white"
          : "border-white/20 text-white/70"
      }`}
    >
      {c === "email" ? <Mail className="h-4 w-4" aria-hidden="true" /> : <WhatsAppIcon />}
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
