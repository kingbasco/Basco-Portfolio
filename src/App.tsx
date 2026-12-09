import { AnimatePresence, LayoutGroup, MotionConfig } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { Loader } from "./components/Chrome";
import { Cursor } from "./components/Cursor";
import { Marquee } from "./components/Hero";
import { Approach, ClientStrip, WhatIDo, Faq, MotionReels, NoirFooter, NoirHero, NoirNav, NoirWork, Services, Timeline, Toolkit } from "./components/Noir";
import { Player, Spotlight, type PlayRequest } from "./components/Overlays";
import { projects, site } from "./content";
import { ScrollProvider, useProjectRoute, useScrollApi } from "./lib/scroll";

function Page() {
  const [ready, setReady] = useState(false);
  const [play, setPlay] = useState<PlayRequest | null>(null);
  const route = useProjectRoute();
  const scroll = useScrollApi();
  const project = route.slug ? projects.find((p) => p.slug === route.slug) : undefined;
  const done = useCallback(() => setReady(true), []);

  useEffect(() => {
    scroll.lock(!!project || !!play);
  }, [project, play, scroll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (play) setPlay(null);
      else if (project) route.close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [play, project, route]);

  return (
    <LayoutGroup>
      <Loader onDone={done} />
      <Cursor />
      <NoirNav />
      <main>
        <NoirHero ready={ready} onPlayReel={() => setPlay({ title: "Showreel 2026", video: site.showreel })} />
        <div className="overflow-hidden py-8">
          <Marquee />
        </div>
        <ClientStrip />
        <WhatIDo onOpen={route.open} />
        <NoirWork onOpen={route.open} />
        <Services />
        <Approach />
        <Toolkit />
        <Timeline />
        <MotionReels onPlay={(r) => setPlay({ title: `${r.title}, ${r.client}`, video: r.video, reel: r })} />
        <Faq />
      </main>
      <NoirFooter />
      <AnimatePresence>
        {project && <Spotlight key="spot" project={project} onClose={route.close} onNext={route.swap} />}
      </AnimatePresence>
      <Player req={play} onClose={() => setPlay(null)} />
    </LayoutGroup>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollProvider>
        <Page />
      </ScrollProvider>
    </MotionConfig>
  );
}
