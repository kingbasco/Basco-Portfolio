import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import TestimonialPage from "./TestimonialPage";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Loader } from "./components/Chrome";
import { Cursor } from "./components/Cursor";
import { NoirFooter, NoirNav } from "./components/Noir";
import { BackToTop, EdgeBlur } from "./components/Motion";
import { Player, type PlayRequest } from "./components/Overlays";
import { asset, isPreview, site } from "./content";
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
    const saved = isPreview && !hash ? Number(sessionStorage.getItem(`pv-scroll:${pathname}`) || 0) : 0;
    if (hash) {
      const id = hash.slice(1);
      setTimeout(() => scroll.to(id), isPreview ? 500 : 60);
    } else if (saved) {
      // admin preview reloads after every edit: stay where the editor was looking
      setTimeout(() => scroll.toY(saved), 350);
    } else {
      scroll.top();
    }
  }, [pathname, hash, navigate, scroll]);
  useEffect(() => {
    if (!isPreview) return;
    let t = 0;
    const save = () => {
      clearTimeout(t);
      t = window.setTimeout(() => sessionStorage.setItem(`pv-scroll:${pathname}`, String(Math.round(window.scrollY))), 150);
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [pathname]);
  return null;
}

/** Applies a custom browser-tab icon from the admin, if one is set. */
function useFavicon() {
  useEffect(() => {
    if (!site.favicon) return;
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (link) {
      link.href = asset(site.favicon);
      link.type = "";
    }
  }, []);
}

function Layout() {
  useFavicon();
  const [ready, setReady] = useState(isPreview);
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
      {!isPreview && <Loader onDone={done} />}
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
          <Route path="/testimonial/:key?" element={<TestimonialPage />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <NoirFooter />
      <EdgeBlur />
      <BackToTop />
      <Player req={play} onClose={() => setPlay(null)} />
      {isPreview && (
        <div className="pointer-events-none fixed left-1/2 top-3 z-[70] -translate-x-1/2 bg-purple px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-purple-ink">
          Preview of unpublished changes
        </div>
      )}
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
