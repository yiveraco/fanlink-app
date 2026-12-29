"use client";
import { use, useEffect, useState } from "react";
import { unsubscribeByToken } from "@/api/fanlink";

export default function UnsubscribePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [state, setState] = useState<"working" | "done" | "error">("working");

  useEffect(() => {
    unsubscribeByToken(token)
      .then(() => setState("done"))
      .catch(() => setState("error"));
  }, [token]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white px-6 text-center">
      <p>
        {state === "working" && "Unsubscribing…"}
        {state === "done" &&
          "You're unsubscribed. You won't get further release alerts from this artist."}
        {state === "error" && "This unsubscribe link is invalid or already used."}
      </p>
    </main>
  );
}
