import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Loader } from "./components/Chrome";
import { Cursor } from "./components/Cursor";
import { NoirFooter, NoirNav } from "./components/Noir";
import { BackToTop, EdgeBlur } from "./components/Motion";
import { Player, type PlayRequest } from "./components/Overlays";
import { site } from "./content";
import { ScrollProvider, useScrollApi } from "./lib/scroll";
import { AboutPage, BlogPage, BlogPostPage, CaseStudyPage, ContactPage, HomePage, NotFoundPage, WorkPage } from "./pages";

/** Scroll to the top (or to #hash) on every route change, and upgrade old #work-slug links. */
function RouteEffects() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const scroll = useScrollApi();
  useEffect(() => {
    if (hash.startsWith("#work-")) {
      navigate(`/work/${hash.slice(6)}`, { replace: true });
      return;
    }
    if (hash) {
      const id = hash.slice(1);
      setTimeout(() => scroll.to(id), 60);
    } else {
      scroll.top();
    }
  }, [pathname, hash, navigate, scroll]);
  return null;
}

function Layout() {
  const [ready, setReady] = useState(false);
  const [play, setPlay] = useState<PlayRequest | null>(null);
  const scroll = useScrollApi();
  const done = useCallback(() => setReady(true), []);

  useEffect(() => {
    scroll.lock(!!play);
  }, [play, scroll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && play) setPlay(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [play]);

  return (
    <>
      <Loader onDone={done} />
      <Cursor />
      <RouteEffects />
      <NoirNav />
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                ready={ready}
                onPlayReel={() => setPlay({ title: "Showreel 2026", video: site.showreel })}
                onPlay={(r) => setPlay({ title: `${r.title}, ${r.client}`, video: r.video, reel: r })}
              />
            }
          />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:slug" element={<CaseStudyPage />} />
          <Route path="/works" element={<Navigate to="/work" replace />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <NoirFooter />
      <EdgeBlur />
      <BackToTop />
      <Player req={play} onClose={() => setPlay(null)} />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
        <ScrollProvider>
          <Layout />
        </ScrollProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
