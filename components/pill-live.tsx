"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { isServiceRoleKey } from "@/lib/data/anon-key";
import { pillPatchFromRow, type PillPatch } from "@/lib/data/pill-patch";

const PillLiveContext = createContext<ReadonlyMap<string, PillPatch>>(new Map());

export function usePillPatch(id: string | undefined): PillPatch | null {
  const patches = useContext(PillLiveContext);
  if (!id) return null;
  return patches.get(id) ?? null;
}

/**
 * Subscribes to drama_pills updates when the public anon env is set.
 * Status and heat replace the cached text in place. There is no motion,
 * so a reduced-motion preference does not need a separate animation path.
 * Unmount removes the channel.
 */
export function PillLiveProvider({
  enabled,
  url = "",
  anonKey = "",
  children,
}: {
  enabled: boolean;
  /** Publishable project URL. Passed from the server so it is not baked empty at build. */
  url?: string;
  /** Anon or publishable key. Never a service-role key. */
  anonKey?: string;
  children: ReactNode;
}) {
  const [patches, setPatches] = useState<ReadonlyMap<string, PillPatch>>(() => new Map());

  useEffect(() => {
    if (!enabled) return;
    const resolvedUrl = url.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
    const resolvedKey = anonKey.trim() || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";
    if (!resolvedUrl || !resolvedKey || isServiceRoleKey(resolvedKey)) return;

    let active = true;
    let unsubscribe: (() => Promise<void>) | undefined;

    const connect = async () => {
      const { createClient } = await import("@supabase/supabase-js");
      if (!active) return;
      const supabase = createClient(resolvedUrl, resolvedKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      });
      const channel = supabase
        .channel("drama-pills-live")
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "drama_pills" },
          (payload: { new: unknown }) => {
            const patch = pillPatchFromRow(payload.new);
            if (!patch) return;
            setPatches((current) => {
              const next = new Map(current);
              next.set(patch.id, patch);
              return next;
            });
          },
        )
        .subscribe();
      unsubscribe = async () => {
        await supabase.removeChannel(channel);
      };
      if (!active) await unsubscribe();
    };

    void connect();

    return () => {
      active = false;
      void unsubscribe?.();
    };
  }, [enabled, url, anonKey]);

  return <PillLiveContext.Provider value={patches}>{children}</PillLiveContext.Provider>;
}
