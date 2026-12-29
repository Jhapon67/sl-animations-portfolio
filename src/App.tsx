import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  ExternalLink,
  Menu,
  Moon,
  Play,
  Sun,
  VolumeX,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { siteConfig } from "./config/siteConfig";
import { animations, artworks, products, storyboards, type Animation, type Artwork } from "./data/portfolio";

type Theme = "dark" | "light";
type SoundName = "hover" | "click" | "navigate" | "select";
interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
  play: (name: SoundName) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.warn(`Could not read the ${key} preference.`, error);
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Could not save the ${key} preference.`, error);
  }
}

function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => {
    const saved = readStorage("sl-animation-sound");
    return saved === "on" || (saved !== "off" && siteConfig.soundEnabledByDefault);
  });
  const enabledRef = useRef(enabled);
  const contextRef = useRef<AudioContext | null>(null);
  const unlockedRef = useRef(false);
  const lastToneRef = useRef(0);

  useEffect(() => {
    enabledRef.current = enabled;
    writeStorage("sl-animation-sound", enabled ? "on" : "off");
  }, [enabled]);

  const unlock = useCallback(() => {
    if (!enabledRef.current || unlockedRef.current) return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      console.warn("Interface sound is unavailable in this browser.");
      return;
    }
    try {
      contextRef.current = new AudioContextConstructor();
      unlockedRef.current = true;
      if (contextRef.current.state === "suspended") {
        void contextRef.current.resume().catch((error: unknown) => {
          console.warn("Could not start interface audio.", error);
        });
      }
    } catch (error) {
      console.warn("Could not create interface audio.", error);
    }
  }, []);

  const play = useCallback((name: SoundName) => {
    const context = contextRef.current;
    if (!enabledRef.current || !unlockedRef.current || !context || context.state === "closed") return;
    const now = performance.now();
    if (now - lastToneRef.current < 45) return;
    lastToneRef.current = now;
    const tones: Record<SoundName, [number, number]> = {
      hover: [680, 0.035],
      click: [290, 0.07],
      navigate: [410, 0.09],
      select: [520, 0.06],
    };
    const [frequency, duration] = tones[name];
    const startTone = () => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.035, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    };
    if (context.state === "running") startTone();
    else if (context.state === "suspended") {
      void context.resume().then(startTone).catch((error: unknown) => {
        console.warn("Could not resume interface audio.", error);
      });
    }
  }, []);

  useEffect(() => {
    const handleUnlock = () => unlock();
    document.addEventListener("pointerdown", handleUnlock, true);
    document.addEventListener("keydown", handleUnlock, true);
    return () => {
      document.removeEventListener("pointerdown", handleUnlock, true);
      document.removeEventListener("keydown", handleUnlock, true);
      if (contextRef.current && contextRef.current.state !== "closed") {
        void contextRef.current.close();
      }
    };
  }, [unlock]);

  return (
    <SoundContext.Provider value={{ enabled, toggle: () => setEnabled((current) => !current), play }}>
      {children}
    </SoundContext.Provider>
  );
}

function useSound() {
  const value = useContext(SoundContext);
  if (!value) throw new Error("useSound must be used inside SoundProvider.");
  return value;
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = readStorage("sl-animation-theme");
    return saved === "light" || saved === "dark" ? saved : siteConfig.defaultTheme;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStorage("sl-animation-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => current === "dark" ? "light" : "dark");
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}
const ThemeContext = createContext<ThemeContextValue | null>(null);

function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider.");
  return value;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { play } = useSound();
  return (
    <button
      className="utility-button"
      type="button"
      onClick={() => { toggleTheme(); play("click"); }}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
    >
      {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      <span>{theme === "dark" ? "LIGHT" : "DARK"}</span>
    </button>
  );
}

function SoundToggle() {
  const { enabled, toggle, play } = useSound();
  return (
    <button
      className={`utility-button sound-toggle${enabled ? " is-enabled" : ""}`}
      type="button"
      onClick={() => { toggle(); if (!enabled) play("click"); }}
      aria-label={`Turn interface sound ${enabled ? "off" : "on"}`}
      aria-pressed={enabled}
      title={`Sound ${enabled ? "on" : "off"}`}
    >
      {enabled ? <AudioLines size={16} /> : <VolumeX size={16} />}
    </button>
  );
}

const navItems = [
  { label: "Home", to: "/" },
  { label: "Arts", to: "/art-gallery" },
   { label: "Animations", to: "/animation-gallery" },
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/about" },
  { label: "Commissions", to: "/commissions" },
  { label: "Behind the Scenes", to: "/storyboards" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { play } = useSound();

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <Link className="wordmark" to="/" aria-label={`${siteConfig.name} home`} onClick={() => play("navigate")}>
        <span className="wordmark-mark"><img src={siteConfig.logoImage} alt="" /></span>
        <span className="wordmark-text">{siteConfig.name.toUpperCase()}</span>
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        onClick={() => { setMenuOpen((open) => !open); play("click"); }}
      >
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav id="primary-navigation" className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={() => play("navigate")}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="header-controls">
        <ThemeToggle />
        <SoundToggle />
      </div>
    </header>
  );
}

function PageFrame({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { play } = useSound();
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    const pageName = navItems.find((item) => item.to === location.pathname)?.label ?? "Page not found";
    document.title = `${pageName} — ${siteConfig.name}`;
    if (previousPath.current !== location.pathname) {
      previousPath.current = location.pathname;
      play("navigate");
      if (!location.hash) {
        const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        window.scrollTo({ top: 0, behavior });
      }
    }
    if (location.hash) {
      const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior }), 40);
    }
  }, [location, play]);
  return <main className="page-enter" key={location.pathname}>{children}</main>;
}

function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Eyebrow>Keep in touch</Eyebrow>
          <h2>FIND ME<br /><em>ELSEWHERE.</em></h2>
        </div>
        <div className="footer-links">
          {siteConfig.socialLinks.map((social) => (
            <a key={social.label} href={social.url} target="_blank" rel="noopener noreferrer">
              {social.label}<ArrowUpRight size={15} />
            </a>
          ))}
        </div>
      </div>
      <div className="footer-bottom">
        <Link className="footer-mark" to="/">{siteConfig.name.toUpperCase()}</Link>
        <span>© {new Date().getFullYear()} {siteConfig.name}</span>
        <span>ARTIST & ANIMATOR</span>
      </div>
    </footer>
  );
}

function PageHeading({ index, title, lead }: { index: string; title: string; lead: string }) {
  return (
    <header className="page-heading wrap">
      <Eyebrow>SL ANIMATIONSツ <span>//</span> {index}</Eyebrow>
      <h1>{title}</h1>
      <p>{lead}</p>
    </header>
  );
}

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function ArtworkLightbox({ artwork, onClose, onChange }: {
  artwork: Artwork | null;
  onClose: () => void;
  onChange?: (direction: -1 | 1) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { play } = useSound();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (artwork && dialog && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    } else if (!artwork && dialog?.open) {
      dialog.close();
    }
  }, [artwork]);

  useEffect(() => {
    if (!artwork) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") onChange?.(-1);
      if (event.key === "ArrowRight") onChange?.(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [artwork, onChange]);

  if (!artwork) return <dialog className="art-dialog" ref={dialogRef} />;
  const inquiryHref = siteConfig.contactEmail
    ? `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(`Question about ${artwork.title}`)}`
    : siteConfig.contactUrl;

  return (
    <dialog
      ref={dialogRef}
      className="art-dialog"
      aria-label={`Artwork details: ${artwork.title}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
      onClose={onClose}
    >
      <div className="dialog-top">
        <span className="micro-label">ARTWORK FILE // {artwork.category.toUpperCase()}</span>
        <button ref={closeRef} type="button" className="icon-button" onClick={() => { play("click"); onClose(); }} aria-label="Close artwork preview"><X /></button>
      </div>
      <div className="dialog-art">
        {onChange && <button className="dialog-arrow dialog-prev" type="button" onClick={() => onChange(-1)} aria-label="Previous artwork"><ArrowLeft /></button>}
        <img src={artwork.src} alt={artwork.title} />
        {onChange && <button className="dialog-arrow dialog-next" type="button" onClick={() => onChange(1)} aria-label="Next artwork"><ArrowRight /></button>}
      </div>
      <div className="dialog-caption">
        <div><Eyebrow>{artwork.category}{artwork.date ? ` // ${artwork.date}` : ""}</Eyebrow><h2>{artwork.title}</h2>{artwork.description && <p>{artwork.description}</p>}</div>
        <a className="button button-pink" href={inquiryHref} target={siteConfig.contactEmail ? undefined : "_blank"} rel={siteConfig.contactEmail ? undefined : "noopener noreferrer"}>
          Ask about this artwork <ArrowUpRight size={16} />
        </a>
      </div>
    </dialog>
  );
}

function ArtworkCarousel({ onSelect }: { onSelect: (item: Artwork) => void }) {
  const order = useMemo(() => shuffle(artworks), []);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { play } = useSound();
  const artwork = order[index];

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduceMotion || order.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % order.length), 5000);
    return () => window.clearInterval(timer);
  }, [order.length, paused]);

  const change = (direction: -1 | 1) => {
    setIndex((current) => (current + direction + order.length) % order.length);
    play("select");
  };

  if (!artwork) return <p className="empty-note">Add artwork to begin this collection.</p>;
  return (
    <div className="feature-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
    >
      <button className="feature-image-button" type="button" onClick={() => onSelect(artwork)} aria-label={`Open ${artwork.title} preview`}>
        <img key={artwork.src} className="feature-image" src={artwork.src} alt={artwork.title} />
        <span className="image-index">SL / ART — {String(index + 1).padStart(2, "0")}</span>
        <span className="image-open"><ExternalLink size={16} /> EXPAND VIEW</span>
      </button>
      <div className="feature-caption">
        <div><Eyebrow>{artwork.category} <span>//</span> SELECTED WORK</Eyebrow><h3>{artwork.title}</h3></div>
        <div className="carousel-controls">
          <span className="carousel-count">{String(index + 1).padStart(2, "0")} <i>/</i> {String(order.length).padStart(2, "0")}</span>
          <button type="button" className="icon-button" onClick={() => change(-1)} aria-label="Previous artwork"><ArrowLeft /></button>
          <button type="button" className="icon-button" onClick={() => change(1)} aria-label="Next artwork"><ArrowRight /></button>
        </div>
      </div>
      <div className="carousel-progress" aria-label={`Artwork ${index + 1} of ${order.length}`}>
        {order.map((item, itemIndex) => <span key={item.src} className={index === itemIndex ? "is-current" : ""} />)}
      </div>
    </div>
  );
}

function ArtworkGrid({ onSelect }: { onSelect: (item: Artwork) => void }) {
  const categories = useMemo(() => ["All", ...new Set(artworks.map((item) => item.category))], []);
  const [activeCategory, setActiveCategory] = useState("All");
  const items = activeCategory === "All" ? artworks : artworks.filter((item) => item.category === activeCategory);
  const { play } = useSound();

  return (
    <>
      <div className="filter-row" aria-label="Filter artwork by category">
        {categories.map((category) => (
          <button key={category} type="button" className={activeCategory === category ? "filter-button is-active" : "filter-button"} onClick={() => { setActiveCategory(category); play("select"); }}>
            {category}<span>{String(category === "All" ? artworks.length : artworks.filter((item) => item.category === category).length).padStart(2, "0")}</span>
          </button>
        ))}
      </div>
      <div className="art-grid">
        {items.map((item, index) => (
          <button key={item.src} type="button" className={`art-tile art-tile-${index % 6}`} onClick={() => { onSelect(item); play("select"); }} aria-label={`View ${item.title}`}>
            <span className="art-tile-media"><img src={item.src} alt={item.title} loading="lazy" decoding="async" /></span>
            <span className="art-tile-caption"><span>{String(index + 1).padStart(2, "0")} / {item.category}</span><strong>{item.title}</strong><ArrowUpRight size={16} /></span>
          </button>
        ))}
      </div>
    </>
  );
}

function AnimationDialog({ item, onClose }: { item: Animation | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (item && dialog && !dialog.open) dialog.showModal();
    else if (!item && dialog?.open) dialog.close();
  }, [item]);
  if (!item) return <dialog ref={dialogRef} className="animation-dialog" />;
  const inquiryHref = siteConfig.contactEmail
    ? `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(`Question about ${item.title}`)}`
    : siteConfig.contactUrl;
  return (
    <dialog ref={dialogRef} className="animation-dialog" onCancel={(event) => { event.preventDefault(); onClose(); }} onClose={onClose} onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}>
      <div className="dialog-top"><span className="micro-label">MOTION FILE // {item.category.toUpperCase()}</span><button type="button" className="icon-button" onClick={onClose} aria-label="Close animation"><X /></button></div>
      <div className="animation-player">
        {item.type === "gif"
          ? <img src={item.src} alt={item.title} />
          : <video src={item.src} poster={item.thumbnail} controls playsInline autoPlay />}
      </div>
      <div className="dialog-caption"><div><Eyebrow>{item.category}{item.duration ? ` // ${item.duration}` : ""}</Eyebrow><h2>{item.title}</h2>{item.description && <p>{item.description}</p>}</div><a className="button button-pink" href={inquiryHref} target={siteConfig.contactEmail ? undefined : "_blank"} rel={siteConfig.contactEmail ? undefined : "noopener noreferrer"}>Ask about this animation <ArrowUpRight size={16} /></a></div>
    </dialog>
  );
}

function Hero() {
  const { play } = useSound();
  return (
    <section className="hero-section">
      <div className="hero-orbit" aria-hidden="true"><span /><i /><b /></div>
      <div className="hero-copy">
        <Eyebrow>ARTIST <span>//</span> ANIMATOR</Eyebrow>
        <h1>SL<br />ANIMATION <em>PORTFOLIO</em></h1>
        <Link className="button button-accent" to="/art-gallery" onClick={() => play("navigate")}>View the work <ArrowDown size={16} /></Link>
        <span className="hero-aside">00 — THE HOME PAGE</span>
      </div>
      <div className="hero-artwork-wrap">
        <div className="hero-artwork-frame">
          <img src={siteConfig.heroArtworkImage} alt="Featured portfolio artwork" />
        </div>
      </div>
      <div className="hero-foot"><span></span><span>SCROLL TO EXPLORE</span></div>
    </section>
  );
}

function Home({ onSelect }: { onSelect: (artwork: Artwork) => void }) {
  const { play } = useSound();
  return (
    <>
      <Hero />
      <section className="featured-section section-pad" id="featured">
        <div className="section-top wrap">
          <div><Eyebrow>01 / SELECTED WORKS</Eyebrow><h2>ART<br /><em>GALLERY</em></h2></div>
        </div>
        <div className="wrap"><ArtworkCarousel onSelect={onSelect} /></div>
        <div className="section-rule wrap"><Link className="text-arrow" to="/art-gallery" onClick={() => play("navigate")}>View all artwork <ArrowUpRight size={17} /></Link></div>
      </section>
      <section className="gallery-teaser">
        <div className="teaser-art">
          {artworks.slice(2, 6).map((art, index) => <button key={art.src} className={`teaser-image teaser-${index}`} type="button" onClick={() => onSelect(art)} aria-label={`Open ${art.title}`}><img src={art.src} alt={art.title} loading="lazy" /></button>)}
          <span className="teaser-stamp">OPEN<br />EDITION</span>
        </div>
        <div className="teaser-copy">
          <Eyebrow>02 / THE FULL COLLECTION</Eyebrow>
          <h2>PIECES OF<br /><em>THE PROCESS.</em></h2>
          <Link className="button button-pink" to="/art-gallery" onClick={() => play("navigate")}>Enter the art gallery <ArrowUpRight size={17} /></Link>
        </div>
      </section>
      <section className="motion-teaser section-pad">
        <div className="section-top wrap">
          <div><Eyebrow>03 / FRAME BY FRAME</Eyebrow><h2>ANIMATIONS</h2><br /></div>
        </div>
        {animations.length > 0 ? <LocalAnimationCarousel /> : (
          <div className="motion-empty wrap">
            <div className="motion-orbit" aria-hidden="true"><span /><i /><b /></div>
            <div><span className="micro-label">MOTION ARCHIVE</span><h3>THE NEXT FRAME<br />ISN’T HERE YET.</h3><p>Animation archive coming soon.</p></div>
          </div>
        )}
        <div className="wrap motion-gallery-link"><Link className="text-arrow" to="/animation-gallery" onClick={() => play("navigate")}>View all animations <ArrowUpRight size={17} /></Link></div>
      </section>
      <section className="youtube-band">
        <div className="youtube-copy">
          <Eyebrow>04 / FEATURED VIDEO</Eyebrow>
          <h2>WATCH THE<br /><em>PROCESS.</em></h2>
          <a className="button button-accent" href={siteConfig.youtubeUrl} target="_blank" rel="noopener noreferrer">Visit my YouTube <ArrowUpRight size={17} /></a>
        </div>
        {siteConfig.featuredYoutubeVideoId ? (
          <div className="youtube-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${siteConfig.featuredYoutubeVideoId}`} title="Featured SL Animation video" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
        ) : <div className="youtube-placeholder"><span className="play-disc"><Play fill="currentColor" /></span><span className="micro-label">ADD A FEATURED VIDEO ID IN SITE CONFIG</span></div>}
      </section>
      <section className="home-shop section-pad" id="shop-preview">
        <div className="section-top wrap">
          <div><Eyebrow>05 / DIGITAL GOODS</Eyebrow><h2>THE <em>SHOP.</em></h2></div>
        </div>
        <div className="shop-preview-row wrap">
          {products.slice(0, 3).map((product, index) => <ProductCover key={product.kofiUrl} product={product} index={index} compact />)}
        </div>
        <div className="section-rule wrap"><Link className="text-arrow" to="/shop" onClick={() => play("navigate")}>Visit the shop <ArrowUpRight size={17} /></Link></div>
      </section>
    </>
  );
}

function ArtGalleryPage({ onSelect }: { onSelect: (artwork: Artwork) => void }) {
  return (
    <div className="inner-page">
      <PageHeading index="01" title="ART GALLERY." lead="Selected illustrations." />
      <section className="gallery-content wrap"><ArtworkGrid onSelect={onSelect} /><p className="gallery-endnote"><span>END OF CURRENT COLLECTION</span><span>{artworks.length} ARTWORKS / SL ANIMATION</span></p></section>
    </div>
  );
}

function StoryboardsPage() {
  return (
    <div className="inner-page">
      <PageHeading index="06" title="Behind the Scenes" lead="Storyboards, sketches, and work in progress." />
      <section className="storyboard-content wrap">
        {storyboards.length ? (
          <>
            <div className="storyboard-grid">
              {storyboards.map((item, index) => (
                <article className="storyboard-card" key={item.src}>
                  <div className="storyboard-image"><img src={item.src} alt={item.title} loading="lazy" /><span>SL / BTS — {String(index + 1).padStart(2, "0")}</span></div>
                  <div className="storyboard-caption"><Eyebrow>{item.category}{item.date ? ` // ${item.date}` : ""}</Eyebrow><h2>{item.title}</h2><p>{item.description}</p></div>
                </article>
              ))}
            </div>
            <p className="gallery-endnote"><span>PROCESS ARCHIVE</span><span>{storyboards.length} ENTRIES / SL ANIMATION</span></p>
          </>
        ) : (
          <div className="empty-archive">
            <div className="motion-orbit" aria-hidden="true"><span /><i /><b /></div>
            <div><h2>BEHIND THE<br /><em>SCENES.</em></h2><p>No process work here yet.</p></div>
          </div>
        )}
      </section>
    </div>
  );
}

function LocalAnimationCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [active, setActive] = useState<Animation | null>(null);
  const item = animations[activeIndex];
  const change = (direction: number) => setActiveIndex((current) => (current + direction + animations.length) % animations.length);
  return (
    <div className="local-animation-carousel wrap">
      <button className="local-animation-frame" type="button" onClick={() => setActive(item)} aria-label={`Open ${item.title}`}>
        <video src={item.src} muted loop autoPlay playsInline preload="metadata" />
        <span className="image-index">SL / MOTION — {String(activeIndex + 1).padStart(2, "0")}</span>
        <span className="image-open"><Play size={15} fill="currentColor" /> EXPAND VIEW</span>
      </button>
      <div className="feature-caption">
        <div><Eyebrow>{item.category}</Eyebrow><h3>{item.title}</h3></div>
        <div className="carousel-controls">
          <span className="carousel-count">{String(activeIndex + 1).padStart(2, "0")}<i>/</i>{String(animations.length).padStart(2, "0")}</span>
          <button className="icon-button" type="button" onClick={() => change(-1)} aria-label="Previous animation"><ArrowLeft /></button>
          <button className="icon-button" type="button" onClick={() => change(1)} aria-label="Next animation"><ArrowRight /></button>
        </div>
      </div>
      <div className="carousel-progress" aria-hidden="true">{animations.map((entry, index) => <span key={entry.src} className={index === activeIndex ? "is-current" : ""} />)}</div>
      <AnimationDialog item={active} onClose={() => setActive(null)} />
    </div>
  );
}

function AnimationGalleryPage() {
  return (
    <div className="inner-page">
      <PageHeading index="02" title="ANIMATION." lead="Selected animation work." />
      <section className="animation-page-content wrap">
        {animations.length > 0 && <LocalAnimationCarousel />}
        <div className="youtube-playlist-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/videoseries?list=${siteConfig.youtubePlaylistId}`}
            title="SL Animation YouTube playlist"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="section-rule"><span>YOUTUBE // SL ANIMATION PLAYLIST</span><a className="text-arrow" href={siteConfig.youtubeUrl} target="_blank" rel="noopener noreferrer">Open YouTube channel <ArrowUpRight size={17} /></a></div>
      </section>
    </div>
  );
}

function ProductCover({ product, index, compact = false }: { product: typeof products[number]; index: number; compact?: boolean }) {
  return (
    <article className={`product-card${compact ? " is-compact" : ""}`}>
      <div className={`product-cover cover-${product.coverColor}`}>
        <span className="product-kicker">{product.coverLabel} <i>///</i> DIGITAL RELEASE</span>
        <span className="cover-glyph" aria-hidden="true">{["✳", "✦", "▧", "◈", "✧"][index % 5]}</span>
        <strong>{product.title}</strong>
        <span className="cover-index">SL / {String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="product-info"><div><h3>{product.title}</h3>{product.description && <p>{product.description}</p>}</div>{product.price && <span className="product-price">{product.price}</span>}</div>
      <a className="button button-accent product-buy" href={product.kofiUrl} target="_blank" rel="noopener noreferrer">Buy on Ko-fi <ArrowUpRight size={16} /></a>
    </article>
  );
}

function ShopPage() {
  return (
    <div className="inner-page">
      <PageHeading index="03" title="THE SHOP." lead="Digital releases." />
      <section className="shop-page-content wrap">
        <div className="shop-note"><span className="micro-label">KO-FI</span><a href={siteConfig.kofiProfileUrl} target="_blank" rel="noopener noreferrer" className="text-arrow">View all products <ArrowUpRight size={17} /></a></div>
        <div className="product-grid">{products.map((product, index) => <ProductCover key={product.kofiUrl} product={product} index={index} />)}</div>
      </section>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="inner-page">
      <PageHeading index="04" title="THE ARTIST." lead="Artist and animator behind SL Animation." />
      <section className="about-layout wrap">
        <div className="profile-visual"><img src={siteConfig.profileImage} alt="Artist profile artwork" /><span className="profile-caption">SL ANIMATION</span><span className="profile-serial">SL—01</span></div>
        <div className="about-copy"><Eyebrow>ARTIST NOTE <span>//</span> 01</Eyebrow><h2>ILLUSTRATION<br /><em>IN MOTION.</em></h2><p>{siteConfig.artistBio}</p></div>
        {(siteConfig.creativeInterests.length > 0 || siteConfig.skills.length > 0 || siteConfig.software.length > 0) && (
          <div className="about-index">
            {siteConfig.creativeInterests.length > 0 && <div><Eyebrow>CREATIVE INTERESTS</Eyebrow><p>{siteConfig.creativeInterests.join(" · ")}</p></div>}
            {(siteConfig.skills.length > 0 || siteConfig.software.length > 0) && <div><Eyebrow>SKILLS & TOOLS</Eyebrow><p>{[...siteConfig.skills, ...siteConfig.software].join(" · ")}</p></div>}
          </div>
        )}
      </section>
      <section className="social-strip wrap"><Eyebrow>OUTSIDE THE FRAME</Eyebrow><div>{siteConfig.socialLinks.map((social) => <a key={social.label} href={social.url} target="_blank" rel="noopener noreferrer">{social.label}<ArrowUpRight size={17} /></a>)}</div></section>
    </div>
  );
}

const commissionFaqs = [
  { question: "What can I commission?", answer: "Illustration, portraits, character design, storyboards, and animation." },
  { question: "What does a commission cost?", answer: "Pricing depends on the request." },
];

function CommissionsPage() {
  return (
    <div className="inner-page">
      <PageHeading index="05" title="COMMISSIONS." lead="Check availability and request custom work." />
      <section className="commission-layout wrap">
        <div className="commission-intro"><Eyebrow>THE OPEN CALL</Eyebrow><h2>CUSTOM<br /><em>ART & MOTION.</em></h2><span className={`commission-status${siteConfig.commissionsOpen ? " is-open" : ""}`}><i />{siteConfig.commissionsOpen ? "COMMISSIONS OPEN" : "COMMISSIONS CLOSED"}</span>
          {siteConfig.commissionsOpen ? <a className="button button-pink" href={siteConfig.commissionFormUrl} target="_blank" rel="noopener noreferrer">Request a commission <ArrowUpRight size={16} /></a> : <span className="button button-disabled" aria-disabled="true">Requests are currently closed <X size={15} /></span>}
          {!siteConfig.commissionsOpen && <a className="text-arrow commission-question" href={siteConfig.contactUrl} target="_blank" rel="noopener noreferrer">Ask about future availability <ArrowUpRight size={16} /></a>}
          <p className="micro-note">Application form: <a href={siteConfig.commissionFormUrl} target="_blank" rel="noopener noreferrer">Google Forms <ExternalLink size={13} /></a></p>
        </div>
        <div className="commission-aside">
          <div className="commission-art-stack">{artworks.slice(0, 3).map((art, index) => <img key={art.src} className={`commission-sample sample-${index}`} src={art.src} alt={`${art.title}, portfolio example`} loading="lazy" />)}<span>PORTFOLIO<br />EXAMPLES</span></div>
          <div className="faq-list"><Eyebrow>QUICK ANSWERS</Eyebrow>{commissionFaqs.map((faq, index) => <details key={faq.question}><summary><span>0{index + 1}</span>{faq.question}<ArrowDown size={15} /></summary><p>{faq.answer}</p></details>)}</div>
        </div>
      </section>
    </div>
  );
}

function NotFound() {
  return <div className="not-found wrap"><Eyebrow>404 // SIGNAL LOST</Eyebrow><h1>THIS PAGE<br /><em>IS OFF THE MAP.</em></h1><Link className="button button-pink" to="/">Return home <ArrowUpRight size={16} /></Link></div>;
}

function AppLayout() {
  const { play } = useSound();
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  useEffect(() => {
    const handlePointerOver = (event: PointerEvent) => {
      const target = event.target;
      const control = target instanceof Element ? target.closest("a, button, summary") : null;
      const related = event.relatedTarget;
      if (control && (!(related instanceof Node) || !control.contains(related))) {
        play("hover");
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("a, button, summary")) play("click");
    };
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [play]);
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div id="main-content"><PageFrame>
        <Routes>
          <Route path="/" element={<Home onSelect={setSelectedArtwork} />} />
          <Route path="/art-gallery" element={<ArtGalleryPage onSelect={setSelectedArtwork} />} />
          <Route path="/animation-gallery" element={<AnimationGalleryPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/commissions" element={<CommissionsPage />} />
          <Route path="/storyboards" element={<StoryboardsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageFrame></div>
      <Footer />
      <ArtworkLightbox artwork={selectedArtwork} onClose={() => setSelectedArtwork(null)} onChange={(direction) => {
        if (!selectedArtwork) return;
        const index = artworks.findIndex((artwork) => artwork.src === selectedArtwork.src);
        setSelectedArtwork(artworks[(index + direction + artworks.length) % artworks.length]);
      }} />
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <SoundProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </SoundProvider>
    </ThemeProvider>
  );
}
