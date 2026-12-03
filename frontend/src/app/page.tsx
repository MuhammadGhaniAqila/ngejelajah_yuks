"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { LumiBanner } from "@/components/LumiBanner";
import { Navbar } from "@/components/Navbar";
import { RideDetailDialog } from "@/components/RideDetailDialog";
import { HeroCarousel } from "@/components/ui/hero-carousel";
import { api } from "@/lib/api";
import { localizeWahana } from "@/lib/i18n";
import { useLang } from "@/lib/preferences";
import type { Wahana } from "@/lib/types";

export default function HomePage() {
  const lang = useLang();
  const [wahanaList, setWahanaList] = useState<Wahana[]>([]);
  const [selectedWahana, setSelectedWahana] = useState<Wahana | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRides = useCallback(async () => {
    const bundle = await api.getPortalHome();
    return Array.isArray(bundle?.wahana) ? bundle.wahana : [];
  }, []);

  const refreshRides = useCallback(() => {
    fetchRides()
      .then((rides) => setWahanaList(rides))
      .catch(() => {
        // HeroCarousel gracefully handles fallback display
      });
  }, [fetchRides]);

  useEffect(() => {
    let active = true;
    fetchRides()
      .then((rides) => {
        if (!active) return;
        setWahanaList(rides);
      })
      .catch(() => {
        // HeroCarousel gracefully handles fallback display
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchRides]);

  const localizedWahanaList = useMemo(
    () =>
      (Array.isArray(wahanaList) ? wahanaList : []).map((w) =>
        localizeWahana(w, lang)
      ),
    [wahanaList, lang]
  );

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <HeroCarousel
          rides={localizedWahanaList}
          onOpenDetail={setSelectedWahana}
          loading={loading}
          lang={lang}
        />

        <LumiBanner />
      </main>

      <Footer />

      <RideDetailDialog
        wahana={selectedWahana}
        onClose={() => setSelectedWahana(null)}
        onQueueCreated={refreshRides}
      />
    </div>
  );
}
