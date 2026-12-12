import { useState, useEffect, useRef } from "react";
import { T } from "../../assets/styles/theme";
import { Btn, Badge, Avatar } from "../../components/UI";
import { submitContactMessage, getOrganizations, startDemo } from "../../api/auth";

// ─── TILT CARD COMPONENT FOR 360 MOVABLE MOUSE HOVER + 3D SCROLL REVEAL ──────
const TiltCard = ({ children, className, style = {}, ...props }) => {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    // Map position to tilt rotation degrees (max 15 degrees tilt)
    const rotateX = -(y / (box.height / 2)) * 15;
    const rotateY = (x / (box.width / 2)) * 15;
    setCoords({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  const tiltStyle = !isVisible
    ? {
      opacity: 0,
      transform: "perspective(1200px) translate3d(0, 64px, -90px) rotateX(14deg) scale(0.94)",
      transition: "opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1)",
    }
    : isHovered
      ? {
        opacity: 1,
        transform: `perspective(1000px) rotateX(${coords.x.toFixed(2)}deg) rotateY(${coords.y.toFixed(2)}deg) translateY(-8px) translateZ(14px)`,
        borderColor: "rgba(212, 175, 55, 0.55)",
        boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 28px 60px rgba(0, 0, 0, 0.32), 0 0 28px rgba(212, 175, 55, 0.16)`,
        transition: "transform 0.05s ease, border-color 0.4s ease, box-shadow 0.4s ease",
      }
      : {
        opacity: 1,
        transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)",
        boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 14px 36px rgba(0, 0, 0, 0.18)`,
        transition: "opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1), transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.5s, box-shadow 0.5s",
      };

  return (
    <div
      ref={cardRef}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        background: T.card,
        backdropFilter: "blur(20px) saturate(140%)",
        WebkitBackdropFilter: "blur(20px) saturate(140%)",
        border: `1px solid ${T.border}`,
        borderRadius: 18,
        padding: 22,
        transformStyle: "preserve-3d",
        ...style,
        ...tiltStyle,
      }}
      {...props}
    >
      <div style={{ transform: "translateZ(20px)", transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </div>
  );
};

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const Icons = {
  course: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  analytics: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  assessment: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  chat: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  video: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  ),
  cert: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  code: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  database: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
    </svg>
  ),
  mobile: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  ),
  shield: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  palette: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 14.7255 3.09032 17.1962 4.85857 19C5.02102 19.1624 5.09337 19.3926 5.04838 19.6171C4.93188 20.1983 4.87 20.7963 4.87 21.4C4.87 21.7314 5.13863 22 5.47 22H12Z" />
    </svg>
  ),
  cloud: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
    </svg>
  ),
  trophy: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34" />
      <path d="M12 2a7 7 0 0 0-7 7v5a7 7 0 0 0 14 0V9a7 7 0 0 0-7-7z" />
    </svg>
  ),
  medal: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  ),
  lightbulb: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.19.37-.4.53-.62a6 6 0 0 0-7.24-9.3 6 6 0 0 0-2.3 8.3c.42.58.82 1.17 1.22 1.76v.86c0 .55.45 1 1 1h5.8a1 1 0 0 0 1-.98v-.88c0-.04 0-.08.01-.12z" />
    </svg>
  ),
  star: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  rocket: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.25-2.5 3.5-2.5 3.5s2.25-1 3.5-2.5" />
      <path d="M12 2C6.5 2 2 6.5 2 12c0 2 .5 3.5 1.5 4.5L8 12.5" />
      <path d="M22 2s-4.5.5-7.5 3.5L11.5 8l3.5 3.5 2.5-3C20.5 5.5 22 2 22 2z" />
      <path d="M9 15l-1.5-.5c-3-1-5-3.5-5-3.5s2.5 1 5.5 2l1 2z" />
    </svg>
  ),
  briefcase: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  target: (color) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
};

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
const NAV_LINKS = ["Home", "Service", "Our Product", "About", "Contact"];

const PublicNav = ({ current, onNavigate, onGoToLogin, showDemoBtn, onStartDemo }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("zenelait-theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("zenelait-theme", theme);
    window.dispatchEvent(new CustomEvent("zenelait-theme-changed", { detail: theme }));
  }, [theme]);

  useEffect(() => {
    const handleThemeChange = (e) => {
      setTheme(e.detail);
    };
    window.addEventListener("zenelait-theme-changed", handleThemeChange);
    return () => window.removeEventListener("zenelait-theme-changed", handleThemeChange);
  }, []);

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          height: 70,
          background: T.headerBg,
          backdropFilter: "blur(24px)",
          borderBottom: `1px solid ${T.border}`,
          boxShadow: "0 4px 30px rgba(0,0,0,0.4)"
        }}
      >
        {/* Logo */}
        <div
          className="nav-logo"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: "Syne",
            fontSize: 20,
            fontWeight: 900,
            cursor: "pointer"
          }}
          onClick={() => onNavigate("home")}
        >
          <img src="zenlogo.png" alt="Zenelait LMS" height={60} width={80} />
          <span className="lms-stat-gradient" style={{ letterSpacing: "0.5px", whiteSpace: "nowrap" }}>
            Zenelait LMS
          </span>
        </div>

        {/* Desktop Menu */}
        <div
          className="desktop-menu"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
          }}
        >
          {NAV_LINKS.map((l) => {
            const isActive = current === l.toLowerCase();
            return (
              <button
                key={l}
                onClick={() => onNavigate(l.toLowerCase())}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  color: isActive ? T.accent : T.text,
                  position: "relative",
                  padding: "6px 2px",
                  transition: "color 0.3s ease",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px"
                }}
              >
                {l}
                {isActive && (
                  <span style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: `linear-gradient(90deg, ${T.primary}, ${T.accent})`,
                    borderRadius: 2
                  }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Actions Container */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* Theme Toggle Button */}
          <div
            onClick={() => setTheme(prev => prev === "bright" ? "dark" : "bright")}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: T.bg3,
              border: `1px solid ${T.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: 15,
              transition: "all 0.3s ease",
              color: T.text
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = T.accent}
            onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
            title={theme === "bright" ? "Switch to Dark Theme" : "Switch to Bright Theme"}
          >
            {theme === "bright" ? "☀️" : "🌙"}
          </div>

          {/* Start Demo Button */}
          {showDemoBtn && (
            <button
              onClick={onStartDemo}
              style={{
                background: "transparent",
                border: `2px solid ${T.accent}`,
                color: T.accent,
                padding: "8px 20px",
                borderRadius: 50,
                fontWeight: 800,
                fontSize: 13,
                cursor: "pointer",
                marginRight: 12,
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = T.accent;
                e.currentTarget.style.color = "#fff";
                e.currentTarget.style.boxShadow = `0 4px 14px ${T.accent}40`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = T.accent;
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              🎁 Start Demo
            </button>
          )}

          {/* Desktop Login Button */}
          <button
            className="desktop-login"
            onClick={onGoToLogin}
            style={{
              background: `linear-gradient(135deg, ${T.primary}, ${T.primaryL})`,
              border: "none",
              color: "#fff",
              padding: "10px 24px",
              borderRadius: 50,
              fontWeight: 800,
              fontSize: 13,
              cursor: "pointer",
              boxShadow: `0 4px 14px ${T.primary}40`,
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = `0 6px 20px ${T.primary}60`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = `0 4px 14px ${T.primary}40`;
            }}
          >
            🚀 Login
          </button>

          {/* Mobile Hamburger */}
          <div
            className="mobile-menu-icon"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              display: "none",
              fontSize: 24,
              cursor: "pointer",
              color: T.text,
            }}
          >
            ☰
          </div>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div
          style={{
            position: "fixed",
            top: 70,
            left: 0,
            right: 0,
            background: T.dropdownBg,
            backdropFilter: "blur(24px)",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            zIndex: 999,
            borderBottom: `1px solid ${T.border}`
          }}
        >
          {NAV_LINKS.map((l) => (
            <button
              key={l}
              onClick={() => {
                onNavigate(l.toLowerCase());
                setMenuOpen(false);
              }}
              style={{
                background: "none",
                border: "none",
                textAlign: "left",
                fontSize: 16,
                fontWeight: 600,
                color: current === l.toLowerCase() ? T.accent : T.text,
                cursor: "pointer",
              }}
            >
              {l}
            </button>
          ))}

          <button
            onClick={() => {
              onGoToLogin();
              setMenuOpen(false);
            }}
            style={{
              marginTop: 12,
              background: `linear-gradient(135deg, ${T.primary}, ${T.accent})`,
              border: "none",
              color: "#fff",
              padding: "12px",
              borderRadius: 30,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            🚀 Login / Register
          </button>

          {showDemoBtn && (
            <button
              onClick={() => {
                onStartDemo();
                setMenuOpen(false);
              }}
              style={{
                marginTop: 8,
                background: "transparent",
                border: `2px solid ${T.accent}`,
                color: T.accent,
                padding: "10px",
                borderRadius: 30,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              🎁 Start 3-Day Demo
            </button>
          )}
        </div>
      )}

      {/* Responsive CSS */}
      <style>
        {`
          .nav-logo {
            margin-left: 24px;
          }
          @media (max-width: 960px) {
            .nav-logo {
              margin-left: 0;
            }
          }
          @media (max-width: 768px) {
            .desktop-menu,
            .desktop-login {
              display: none !important;
            }

            .mobile-menu-icon {
              display: block !important;
            }
          }
        `}
      </style>
    </>
  );
};

// ─── FOOTER ───────────────────────────────────────────────────────────────────
const PublicFooter = ({ onNavigate }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const footerCols = [
    {
      h: "Explore",
      items: [
        { label: "Home", page: "home" },
        { label: "Service", page: "service" },
        { label: "Our Product", page: "our product" },
        { label: "About", page: "about" },
        { label: "Contact", page: "contact" },
      ],
    },
    {
      h: "LMS Portals",
      items: [
        { label: "Student Portal", page: "service" },
        { label: "Teacher Portal", page: "service" },
        { label: "Parent Wallet", page: "service" },
        { label: "Admin Console", page: "service" },
      ],
    },
    {
      h: "Products",
      items: [
        { label: "Zenelait ERP", page: "our product" },
        { label: "Hospital HMS", page: "our product" },
        { label: "AI CRM & HRMS", page: "our product" },
        { label: "Rideuu & School Cab", page: "our product" },
      ],
    },
  ];

  return (
    <footer style={{ background: T.bg2, borderTop: `1px solid ${T.border}`, padding: isMobile ? "48px 24px 24px" : "60px 60px 32px", marginTop: 80, position: "relative", zIndex: 5 }}>
      <div style={{
        display: "grid",
        gridTemplateColumns: isMobile ? "1fr 1fr" : "2fr 1fr 1fr 1fr",
        gap: isMobile ? 32 : 40,
        maxWidth: 1200,
        margin: "0 auto"
      }}>
        {/* Brand block — full width on mobile */}
        <div style={{ gridColumn: isMobile ? "1 / -1" : "auto" }}>
          <div style={{ fontFamily: "Syne", fontSize: 20, fontWeight: 900, marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
            <img src="logo.png" alt="Zenelait LMS" height={52} width={115} style={{ borderRadius: 10 }} />
          </div>
          <p style={{ fontSize: 13, color: T.muted, lineHeight: 1.8, maxWidth: 280 }}>
            Enterprise-grade Learning Management System &amp; multi-product software suite powering education and businesses globally.
          </p>
        </div>

        {footerCols.map(col => (
          <div key={col.h}>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1.5, color: T.muted, marginBottom: 18 }}>
              {col.h}
            </div>
            {col.items.map(item => (
              <div key={item.label}
                onClick={() => onNavigate && onNavigate(item.page)}
                style={{ fontSize: 13, color: T.muted, marginBottom: 10, cursor: "pointer", transition: "color .2s" }}
                onMouseEnter={e => e.target.style.color = T.accent}
                onMouseLeave={e => e.target.style.color = T.muted}
              >{item.label}</div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", fontSize: 12, color: T.muted, borderTop: `1px solid ${T.border}`, paddingTop: 28, marginTop: 44 }}>
        © 2026 Zenelait InfoTech. All rights reserved. Powered by Zenelait LMS v2.1
      </div>
    </footer>
  );
};

// ─── LMS SERVICES DATA ────────────────────────────────────────────────────────
const SERVICES_DATA = [
  {
    icon: Icons.course,
    title: "Course & Curriculum Management",
    badge: "Academic Delivery",
    desc: "Organize subjects, chapters, video lessons, PDFs, and study materials in one structured learning hub.",
    capabilities: [
      "Module & chapter-wise course builder",
      "Video lectures, notes & downloadable PDFs",
      "Assignment uploads & submission tracking",
      "Student completion & progress bars",
    ],
    color: T.primaryL,
  },
  {
    icon: Icons.assessment,
    title: "Online Exams & Assessments",
    badge: "Smart Evaluation",
    desc: "Conduct timed quizzes, tests, and full exams with instant auto-grading and detailed performance reports.",
    capabilities: [
      "MCQ, descriptive & timed online tests",
      "Automated grading & instant scorecards",
      "Question banks & randomized test sets",
      "Rankings, pass/fail & skill analytics",
    ],
    color: T.accent,
  },
  {
    icon: Icons.video,
    title: "Live Classes & Video Learning",
    badge: "Interactive Classroom",
    desc: "Deliver seamless virtual classes with real-time engagement and recorded session replays.",
    capabilities: [
      "Scheduled live classroom sessions",
      "Recorded lecture library for revision",
      "Real-time doubt clearing & Q&A",
      "Batch & timetable synchronization",
    ],
    color: T.accentR,
  },
  {
    icon: Icons.analytics,
    title: "Attendance & Performance Analytics",
    badge: "Progress Tracking",
    desc: "Monitor daily attendance, exam trends, and batch-wide academic growth in real time.",
    capabilities: [
      "One-click daily & subject attendance",
      "Student & batch performance dashboards",
      "Early alerts for low attendance or scores",
      "Exportable academic & audit reports",
    ],
    color: T.accentY,
  },
  {
    icon: Icons.cert,
    title: "Digital Certificates & Credentials",
    badge: "Verified Awards",
    desc: "Automatically issue branded, verifiable digital certificates when students complete courses or milestones.",
    capabilities: [
      "Custom certificate templates & branding",
      "Auto-issuance on course completion",
      "Instant PDF download & print support",
      "Unique certificate ID verification",
    ],
    color: T.accentG,
  },
  {
    icon: Icons.shield,
    title: "Parent Wallet & Fee Payments",
    badge: "Finance & Receipts",
    desc: "Simplify tuition fees, wallet top-ups, and payment tracking with integrated online checkout.",
    capabilities: [
      "Razorpay online fee & course payments",
      "Dedicated parent wallet & transaction history",
      "Automated payment receipts & invoices",
      "Fee due reminders & admin reconciliation",
    ],
    color: T.primaryL,
  },
  {
    icon: Icons.code,
    title: "AI Learning Assistant",
    badge: "24/7 AI Tutor",
    desc: "Built-in AI assistant to help students, teachers, and admins with instant answers and smart workflows.",
    capabilities: [
      "Instant 24/7 student doubt resolution",
      "Smart study summaries & topic help",
      "Teacher & admin productivity assistance",
      "Context-aware guidance inside the portal",
    ],
    color: T.accent,
  },
  {
    icon: Icons.chat,
    title: "Forum, Messaging & Alerts",
    badge: "Campus Community",
    desc: "Keep students, teachers, and parents connected with forums, announcements, and instant notifications.",
    capabilities: [
      "Interactive course discussion forums",
      "In-app notifications & email alerts",
      "Parent-teacher communication updates",
      "Organization-wide announcements",
    ],
    color: T.accentG,
  },
];

// ─── PRODUCTS DATA ────────────────────────────────────────────────────────────
const PRODUCTS_DATA = [
  {
    icon: Icons.assessment,
    name: "Zenelait ERP",
    tag: "Enterprise Suite",
    desc: "All-in-one enterprise resource planning software connecting finance, inventory, procurement, and multi-branch operations in real time.",
    features: ["Multi-Branch Control", "Inventory & Stock", "Finance & Accounts", "Role-Based Access"],
    color: T.primaryL,
  },
  {
    icon: Icons.course,
    name: "LMS",
    tag: "EdTech Flagship",
    desc: "AI-powered Learning Management System built for schools, colleges, and training institutes with dedicated portals for every role.",
    features: ["Courses & Live Classes", "Online Assessments", "Parent Wallet & Alerts", "Digital Certificates"],
    color: T.accent,
  },
  {
    icon: Icons.shield,
    name: "Hospital HMS",
    tag: "Healthcare",
    desc: "Complete Hospital Management System streamlining patient registration, OPD/IPD, doctor schedules, pharmacy, lab reports, and billing.",
    features: ["OPD / IPD & EMR", "Lab & Pharmacy Sync", "Doctor Scheduling", "Insurance & Billing"],
    color: T.accentG,
  },
  {
    icon: Icons.analytics,
    name: "Billing Software",
    tag: "POS & GST",
    desc: "Lightning-fast billing and invoicing platform for retail, wholesale, and service businesses with automated GST filing and stock alerts.",
    features: ["GST Invoicing & POS", "Thermal & PDF Bills", "Due Reminders", "Tax & Profit Reports"],
    color: T.accentY,
  },
  {
    icon: Icons.database,
    name: "HRMS",
    tag: "Workforce & Payroll",
    desc: "Modern Human Resource Management System automating attendance, shift rosters, leave approvals, payroll, and employee performance.",
    features: ["Biometric & Geo Attendance", "1-Click Payroll", "Leave & Shift Rosters", "Appraisal Tracking"],
    color: T.accentR,
  },
  {
    icon: Icons.chat,
    name: "AI CRM",
    tag: "Intelligent Sales",
    desc: "AI-driven Customer Relationship Management that scores leads, automates WhatsApp/email follow-ups, and forecasts revenue.",
    features: ["AI Lead Scoring", "Automated Follow-ups", "Visual Sales Pipeline", "Omnichannel Inbox"],
    color: T.primaryL,
  },
  {
    icon: Icons.mobile,
    name: "Rideuu",
    tag: "On-Demand Mobility",
    desc: "Complete ride-hailing and taxi dispatch platform with passenger app, driver app, live GPS tracking, dynamic pricing, and wallet payouts.",
    features: ["Live GPS Dispatch", "Rider & Driver Apps", "Dynamic Fare Engine", "In-App Wallet & SOS"],
    color: T.accent,
  },
  {
    icon: Icons.cloud,
    name: "School Cab",
    tag: "Student Transport",
    desc: "Smart school bus and cab tracking solution ensuring student safety with live route tracking, instant parent alerts, and attendance logs.",
    features: ["Live Bus/Cab Tracking", "Pickup & Drop Alerts", "Route Geofencing", "Driver Verification"],
    color: T.accentG,
  },
];

// ─── SERVICE PAGE ─────────────────────────────────────────────────────────────
export const Service = ({ onLogin, showDemoBtn, onStartDemo }) => (
  <div className="animated-fade-in lms-3d-section" style={{ position: "relative", padding: "80px 24px 100px", maxWidth: 1240, margin: "0 auto" }}>
    <div className="lms-glow-orb cyan" style={{ top: "8%", left: "5%" }} />
    <div className="lms-glow-orb purple" style={{ bottom: "10%", right: "5%" }} />
    <div style={{ textAlign: "center", marginBottom: 56 }}>
      <Badge type="primary">LMS Services</Badge>
      <h2 className="lms-text-animated-gradient" style={{ fontFamily: "Syne", fontSize: "clamp(32px, 4.5vw, 46px)", fontWeight: 900, margin: "14px 0 0", letterSpacing: "-0.5px", display: "block" }}>
        Services Provided in Zenelait LMS
      </h2>
      <p style={{ fontSize: 15, color: T.muted, marginTop: 14, maxWidth: 680, marginInline: "auto", lineHeight: 1.75 }}>
        Everything your institution needs inside one unified Learning Management System—from courses, live classes, and online exams to attendance, parent wallets, certificates, and AI assistance.
      </p>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 24, marginBottom: 56 }}>
      {SERVICES_DATA.map((f, idx) => (
        <TiltCard
          key={idx}
          className="interactive-card lms-3d-card-motion"
          style={{ padding: 28, background: T.bg2, animationDelay: `${idx * 0.18}s` }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <div className="feature-icon-box" style={{ width: 54, height: 54, borderRadius: 14, background: `${f.color}16`, display: "flex", alignItems: "center", justifyContent: "center", color: f.color }}>
              {f.icon(f.color)}
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: `${f.color}18`, color: f.color, border: `1px solid ${f.color}35` }}>
              {f.badge}
            </span>
          </div>
          <h3 style={{ fontSize: 19, fontWeight: 800, fontFamily: "Syne", marginBottom: 8 }}>{f.title}</h3>
          <p style={{ fontSize: 13.5, color: T.muted, lineHeight: 1.65, marginBottom: 16 }}>{f.desc}</p>
          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            {f.capabilities.map((cap, cIdx) => (
              <div key={cIdx} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 12.5, color: T.text, lineHeight: 1.45 }}>
                <span style={{ color: f.color, fontWeight: 800, marginTop: 1 }}>✓</span>
                <span>{cap}</span>
              </div>
            ))}
          </div>
        </TiltCard>
      ))}
    </div>

    <div style={{ textAlign: "center", display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
      <Btn variant="primary" size="lg" onClick={onLogin}>Get Started →</Btn>
      {showDemoBtn && (
        <Btn size="lg" onClick={onStartDemo} style={{ background: `linear-gradient(135deg, ${T.accent}, ${T.primaryL})`, border: "none", color: "#fff" }}>
          Start Free Demo 🚀
        </Btn>
      )}
    </div>
  </div>
);

// ─── OUR PRODUCT PAGE ─────────────────────────────────────────────────────────
export const OurProduct = ({ onLogin, showDemoBtn, onStartDemo }) => (
  <div className="animated-fade-in lms-3d-section" style={{ position: "relative", padding: "80px 24px 100px", maxWidth: 1240, margin: "0 auto" }}>
    <div className="lms-glow-orb purple" style={{ top: "6%", right: "6%" }} />
    <div className="lms-glow-orb cyan" style={{ bottom: "12%", left: "6%" }} />
    <div style={{ textAlign: "center", marginBottom: 56 }}>
      <Badge type="info">Our Products</Badge>
      <h2 className="lms-text-animated-gradient" style={{ fontFamily: "Syne", fontSize: "clamp(32px, 4.5vw, 46px)", fontWeight: 900, margin: "14px 0 0", letterSpacing: "-0.5px", display: "block" }}>
        Zenelait Product Suite
      </h2>
      <p style={{ fontSize: 15, color: T.muted, marginTop: 14, maxWidth: 660, marginInline: "auto", lineHeight: 1.75 }}>
        Ready-to-deploy, enterprise-grade software products crafted by Zenelait InfoTech to power schools, hospitals, businesses, and mobility fleets.
      </p>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24, marginBottom: 56 }}>
      {PRODUCTS_DATA.map((p, idx) => (
        <TiltCard
          key={p.name}
          className="interactive-card lms-3d-card-motion"
          style={{ padding: 28, background: T.bg2, animationDelay: `${idx * 0.16}s`, display: "flex", flexDirection: "column", justifyContent: "space-between" }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div className="feature-icon-box" style={{ width: 52, height: 52, borderRadius: 14, background: `${p.color}18`, display: "flex", alignItems: "center", justifyContent: "center", color: p.color }}>
                {p.icon(p.color)}
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "5px 11px", borderRadius: 999, background: `${p.color}18`, color: p.color, border: `1px solid ${p.color}35` }}>
                {p.tag}
              </span>
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800, fontFamily: "Syne", marginBottom: 10 }}>{p.name}</h3>
            <p style={{ fontSize: 13.5, color: T.muted, lineHeight: 1.68, marginBottom: 18 }}>{p.desc}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {p.features.map((feat) => (
                <span
                  key={feat}
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    padding: "4px 10px",
                    borderRadius: 8,
                    background: T.bg3,
                    border: `1px solid ${T.border}`,
                    color: T.text,
                  }}
                >
                  {feat}
                </span>
              ))}
            </div>
          </div>
          <Btn
            variant="ghost"
            size="sm"
            onClick={showDemoBtn ? onStartDemo : onLogin}
            style={{ width: "100%", justifyContent: "center", borderColor: `${p.color}45`, color: p.color }}
          >
            Explore {p.name} →
          </Btn>
        </TiltCard>
      ))}
    </div>

    <div style={{ textAlign: "center", display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
      <Btn variant="primary" size="lg" onClick={onLogin}>Launch Portal →</Btn>
      {showDemoBtn && (
        <Btn size="lg" onClick={onStartDemo} style={{ background: `linear-gradient(135deg, ${T.accent}, ${T.primaryL})`, border: "none", color: "#fff" }}>
          Book Live Product Demo 🚀
        </Btn>
      )}
    </div>
  </div>
);

// ─── ROLE PREVIEW DATA FOR LANDING HERO ───────────────────────────────────────
const HERO_ROLE_PREVIEWS = {
  Student: {
    color: T.accent,
    title: "Student Learning Hub",
    subtitle: "Live classes, AI doubt tutor, exams & certificates",
    metrics: [
      { label: "Course Progress", value: "92%" },
      { label: "Attendance", value: "96%" },
      { label: "Certificates", value: "6 Earned" },
    ],
    highlights: ["AI Study Assistant Active", "Next Live Class: 4:00 PM", "Instant Exam Scorecards"],
  },
  Teacher: {
    color: T.accentG,
    title: "Faculty Command Center",
    subtitle: "Smart grading, attendance, materials & batch insights",
    metrics: [
      { label: "Active Batches", value: "8" },
      { label: "Avg. Score", value: "88%" },
      { label: "Graded Today", value: "42" },
    ],
    highlights: ["1-Click Daily Attendance", "Auto-Graded Question Banks", "Upload Videos & PDFs"],
  },
  Parent: {
    color: T.accentY,
    title: "Parent Visibility & Wallet",
    subtitle: "Real-time attendance alerts, marks & online fee payments",
    metrics: [
      { label: "Wallet Balance", value: "₹4,500" },
      { label: "Term Fee", value: "Paid ✓" },
      { label: "Rank", value: "Top 5%" },
    ],
    highlights: ["Instant Absence Alerts", "Razorpay Fee Checkout", "Direct Teacher Updates"],
  },
  Admin: {
    color: T.primaryL,
    title: "Campus Admin Console",
    subtitle: "Multi-branch control, revenue analytics & role permissions",
    metrics: [
      { label: "Students", value: "1,420" },
      { label: "Fee Collection", value: "98.4%" },
      { label: "Uptime", value: "99.9%" },
    ],
    highlights: ["Automated Fee Reminders", "Custom Certificate Templates", "Live Revenue Dashboard"],
  },
};

// ─── 3D CIRCULAR SCROLL-ROTATING CARD SHOWCASE ────────────────────────────────
const Circular3DShowcase = ({ items, onNavigate }) => {
  const ringRef = useRef(null);
  const manualRef = useRef(0);
  const [radius, setRadius] = useState(() => (window.innerWidth < 640 ? 210 : 340));

  useEffect(() => {
    const onResize = () => setRadius(window.innerWidth < 640 ? 210 : 340);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let rafId = null;
    const updateRotation = () => {
      if (ringRef.current) {
        const scrollAngle = (window.scrollY || 0) * 0.22;
        const totalY = -(scrollAngle + manualRef.current);
        ringRef.current.style.transform = `rotateX(-6deg) rotateY(${totalY.toFixed(2)}deg)`;
      }
      rafId = null;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateRotation);
    };

    updateRotation();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const spinBy = (deg) => {
    manualRef.current += deg;
    if (ringRef.current) {
      const scrollAngle = (window.scrollY || 0) * 0.22;
      const totalY = -(scrollAngle + manualRef.current);
      ringRef.current.style.transform = `rotateX(-6deg) rotateY(${totalY.toFixed(2)}deg)`;
    }
  };

  const step = 360 / items.length;

  return (
    <section style={{ padding: "70px 24px 50px", maxWidth: 1240, margin: "0 auto", position: "relative" }}>
      <div style={{ textAlign: "center", marginBottom: 30 }}>
        <Badge type="info">3D Orbital Showcase</Badge>
        <h2 style={{ fontFamily: "Syne", fontSize: "clamp(28px, 4vw, 38px)", fontWeight: 900, margin: "12px 0 8px" }}>
          Scroll to Spin Our 3D Product Ring
        </h2>
        <p style={{ fontSize: 13.5, color: T.muted, maxWidth: 540, margin: "0 auto" }}>
          Move your mouse wheel down to rotate all 8 Zenelait platforms in 3D space.
        </p>
      </div>

      <div
        style={{
          position: "relative",
          height: 540,
          padding: "30px 0",
          perspective: "1300px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflowX: "hidden",
          overflowY: "visible",
        }}
      >
        <div
          ref={ringRef}
          style={{
            position: "relative",
            width: 255,
            height: 295,
            transformStyle: "preserve-3d",
            transition: "transform 0.12s ease-out",
          }}
        >
          {items.map((item, idx) => {
            const angle = idx * step;
            return (
              <div
                key={item.name}
                onClick={() => onNavigate && onNavigate("our product")}
                className="lms-reel-card"
                style={{
                  position: "absolute",
                  inset: 0,
                  padding: "20px 18px",
                  borderRadius: 18,
                  background: T.card,
                  backdropFilter: "blur(20px) saturate(140%)",
                  WebkitBackdropFilter: "blur(20px) saturate(140%)",
                  border: `1px solid ${T.border}`,
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16), 0 18px 40px rgba(0,0,0,0.28)",
                  transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                  backfaceVisibility: "visible",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: `${item.color}18`, display: "flex", alignItems: "center", justifyContent: "center", color: item.color }}>
                    {item.icon(item.color)}
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, color: item.color, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {item.tag}
                  </span>
                </div>
                <div>
                  <div style={{ fontFamily: "Syne", fontSize: 16, fontWeight: 800, color: T.text, marginBottom: 6 }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.5 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 14 }}>
        <Btn variant="ghost" size="sm" onClick={() => spinBy(-45)}>‹ Rotate Left</Btn>
        <Btn variant="ghost" size="sm" onClick={() => spinBy(45)}>Rotate Right ›</Btn>
      </div>
    </section>
  );
};

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
export const Home = ({ onLogin, showDemoBtn, onStartDemo, onNavigate }) => {
  const [activeRole, setActiveRole] = useState("Student");
  const [showTourModal, setShowTourModal] = useState(false);
  const roleData = HERO_ROLE_PREVIEWS[activeRole];

  return (
    <div className="animated-fade-in" style={{ position: "relative" }}>
      {/* HERO */}
      <section style={{ minHeight: "90vh", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", padding: "56px 24px", background: `radial-gradient(ellipse 80% 80% at 50% -10%, rgba(124,58,237,.22) 0%, transparent 75%), radial-gradient(ellipse 60% 60% at 85% 85%, rgba(6,182,212,.1) 0%, transparent 60%)` }}>
        <div className="lms-glow-orb purple" style={{ top: "15%", left: "8%" }} />
        <div className="lms-glow-orb cyan" style={{ bottom: "20%", right: "10%" }} />

        <div className="hero-split-grid" style={{ maxWidth: 1240, width: "100%", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 48, alignItems: "center", position: "relative", zIndex: 2 }}>
          {/* Left Hero Column */}
          <div>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(212, 175, 55, 0.08)",
              border: "1px solid rgba(212, 175, 55, 0.35)",
              backdropFilter: "blur(12px)",
              borderRadius: 50,
              padding: "8px 18px",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#D4AF37",
              marginBottom: 26,
            }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#D4AF37", animation: "pulseDot 1.8s infinite", display: "inline-block" }} />
              Enterprise Learning &amp; Software Suite
            </div>

            <h1 className="lms-text-animated-gradient" style={{ fontSize: "clamp(36px,5.2vw,64px)", fontWeight: 900, lineHeight: 1.08, marginBottom: 24, letterSpacing: "-1.5px" }}>
              Transform Education with<br /> ZenelaitInfoTech
            </h1>

            <p style={{ fontSize: 17, color: T.muted, maxWidth: 560, marginBottom: 34, lineHeight: 1.75 }}>
              An all-in-one AI-integrated learning network supporting smart workflows for students, teachers, parents, and administrative staff.
            </p>

            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 38 }}>
              <Btn variant="primary" size="xl" onClick={onLogin} style={{ transform: "scale(1)", transition: "transform .2s" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>Get Started →</Btn>
              {showDemoBtn && (
                <Btn onClick={onStartDemo} style={{ transform: "scale(1)", transition: "transform .2s", background: `linear-gradient(135deg, ${T.accent}, ${T.primaryL})`, border: "none", color: "#fff" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>Start Free Demo 🚀</Btn>
              )}
              <Btn variant="ghost" size="xl" onClick={() => setShowTourModal(true)} style={{ transform: "scale(1)", transition: "transform .2s" }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>Watch Demo ▶</Btn>
            </div>

            <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
              {[["12K+", "Active Students"], ["450+", "Courses"], ["98%", "Satisfaction"], ["85+", "Expert Teachers"]].map(([n, l]) => (
                <div key={l} className="lms-float">
                  <div className="lms-stat-gradient" style={{ fontFamily: "Syne", fontSize: 32, fontWeight: 900 }}>{n}</div>
                  <div style={{ fontSize: 12.5, color: T.muted, marginTop: 2, fontWeight: 600 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Hero Column: Interactive 3D Live Platform Preview */}
          <TiltCard className="interactive-card" style={{ padding: 26, background: T.bg2, borderRadius: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#EF4444" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#F59E0B" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#10B981" }} />
                <span style={{ fontSize: 11.5, fontWeight: 700, color: T.muted, marginLeft: 8 }}>LIVE PLATFORM PREVIEW</span>
              </div>
              <Badge type="info">v2.1 Live</Badge>
            </div>

            {/* Role Switcher Tabs */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {Object.keys(HERO_ROLE_PREVIEWS).map((role) => {
                const active = activeRole === role;
                const col = HERO_ROLE_PREVIEWS[role].color;
                return (
                  <button
                    key={role}
                    onClick={() => setActiveRole(role)}
                    style={{
                      flex: 1,
                      minWidth: 70,
                      padding: "8px 10px",
                      borderRadius: 10,
                      border: `1px solid ${active ? col : T.border}`,
                      background: active ? `${col}20` : T.bg3,
                      color: active ? col : T.muted,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      transition: "all 0.25s ease",
                    }}
                  >
                    {role}
                  </button>
                );
              })}
            </div>

            {/* Active Role Preview Body */}
            <div style={{ background: T.bg3, borderRadius: 14, padding: 20, border: `1px solid ${T.border}`, marginBottom: 16 }}>
              <div style={{ fontFamily: "Syne", fontSize: 18, fontWeight: 800, color: roleData.color, marginBottom: 4 }}>
                {roleData.title}
              </div>
              <div style={{ fontSize: 12.5, color: T.muted, marginBottom: 18 }}>{roleData.subtitle}</div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 18 }}>
                {roleData.metrics.map((m) => (
                  <div key={m.label} style={{ background: T.bg2, borderRadius: 10, padding: "12px 8px", textAlign: "center", border: `1px solid ${T.border}` }}>
                    <div style={{ fontFamily: "Syne", fontSize: 17, fontWeight: 900, color: T.text }}>{m.value}</div>
                    <div style={{ fontSize: 10.5, color: T.muted, marginTop: 3, fontWeight: 600 }}>{m.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {roleData.highlights.map((h) => (
                  <div key={h} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: T.text }}>
                    <span style={{ color: roleData.color, fontWeight: 900 }}>✓</span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 12, color: T.muted }}>Switch roles above to preview</span>
              <Btn size="sm" variant="primary" onClick={onLogin}>Open {activeRole} Login →</Btn>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* ENTERPRISE TRUST & COMPLIANCE STRIP */}
      <div style={{
        borderTop: `1px solid ${T.border}`,
        borderBottom: `1px solid ${T.border}`,
        background: "rgba(212, 175, 55, 0.03)",
        backdropFilter: "blur(14px)",
        padding: "18px 24px",
      }}>
        <div style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px 32px",
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: T.muted,
        }}>
          {[
            "99.99% Cloud Uptime",
            "256-Bit SSL Encrypted",
            "Razorpay Verified Payments",
            "AI-Powered Analytics",
            "Multi-Branch Ready",
          ].map((item, idx) => (
            <div key={item} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {idx > 0 && <span style={{ color: "rgba(212, 175, 55, 0.55)" }}>◆</span>}
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3D CIRCULAR SCROLL-ROTATING CARD SHOWCASE */}
      <Circular3DShowcase items={PRODUCTS_DATA} onNavigate={onNavigate} />

      {/* ROLE ECOSYSTEM */}
      <section style={{ padding: "80px 24px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <Badge type="info">Connected Campus</Badge>
          <h2 style={{ fontFamily: "Syne", fontSize: 38, fontWeight: 800, margin: "14px 0 8px" }}>Built for Every Role</h2>
          <p style={{ fontSize: 14.5, color: T.muted, maxWidth: 580, margin: "0 auto" }}>
            One unified login experience tailored for every stakeholder in your institution.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 22 }}>
          {Object.entries(HERO_ROLE_PREVIEWS).map(([role, info]) => (
            <TiltCard key={role} className="interactive-card" style={{ padding: 26, background: T.bg2 }}>
              <span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1, color: info.color }}>
                {role} Portal
              </span>
              <h3 style={{ fontFamily: "Syne", fontSize: 19, fontWeight: 800, margin: "10px 0 8px" }}>{info.title}</h3>
              <p style={{ fontSize: 13, color: T.muted, lineHeight: 1.6, marginBottom: 14 }}>{info.subtitle}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {info.highlights.map((h) => (
                  <div key={h} style={{ fontSize: 12, color: T.text, display: "flex", gap: 6 }}>
                    <span style={{ color: info.color, fontWeight: 800 }}>•</span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      <About />
      <Achievements />

      {/* LMS FEATURES */}
      <section style={{ padding: "100px 24px", maxWidth: 1200, margin: "0 auto", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <Badge type="primary">LMS Services</Badge>
          <h2 style={{ fontFamily: "Syne", fontSize: 40, fontWeight: 800, margin: "14px 0", letterSpacing: "-0.5px" }}>Everything You Need to Succeed</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
          {SERVICES_DATA.map((f, idx) => (
            <TiltCard key={idx} className="interactive-card" style={{ padding: 28, background: T.bg2 }}>
              <div className="feature-icon-box" style={{ width: 54, height: 54, borderRadius: 14, background: `${f.color}16`, display: "flex", alignItems: "center", justifyContent: "center", color: f.color, marginBottom: 18 }}>
                {f.icon(f.color)}
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 800, fontFamily: "Syne", marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 13.5, color: T.muted, lineHeight: 1.65, marginBottom: 14 }}>{f.desc}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {f.capabilities.slice(0, 2).map((cap) => (
                  <span key={cap} style={{ fontSize: 11, fontWeight: 600, padding: "4px 9px", borderRadius: 6, background: T.bg3, border: `1px solid ${T.border}`, color: T.text }}>
                    {cap}
                  </span>
                ))}
              </div>
            </TiltCard>
          ))}
        </div>
        {onNavigate && (
          <div style={{ textAlign: "center", marginTop: 40 }}>
            <Btn variant="ghost" size="lg" onClick={() => onNavigate("service")}>View All LMS Services →</Btn>
          </div>
        )}
      </section>

      {/* OUR PRODUCT SPOTLIGHT */}
      <section style={{ padding: "40px 24px 90px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <Badge type="info">Our Product Suite</Badge>
          <h2 style={{ fontFamily: "Syne", fontSize: 38, fontWeight: 800, margin: "14px 0 10px" }}>8 Enterprise Products by Zenelait</h2>
          <p style={{ fontSize: 14.5, color: T.muted, maxWidth: 600, margin: "0 auto" }}>
            Beyond LMS—explore our complete ecosystem of ERP, Healthcare, Billing, HRMS, AI CRM, and Mobility platforms.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 18 }}>
          {PRODUCTS_DATA.map((p) => (
            <TiltCard key={p.name} className="interactive-card" style={{ padding: 22, background: T.bg2 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `${p.color}18`, display: "flex", alignItems: "center", justifyContent: "center", color: p.color }}>
                  {p.icon(p.color)}
                </div>
                <div>
                  <div style={{ fontFamily: "Syne", fontSize: 16, fontWeight: 800 }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: p.color, fontWeight: 700 }}>{p.tag}</div>
                </div>
              </div>
              <p style={{ fontSize: 12.5, color: T.muted, lineHeight: 1.55 }}>{p.desc}</p>
            </TiltCard>
          ))}
        </div>
        {onNavigate && (
          <div style={{ textAlign: "center", marginTop: 36 }}>
            <Btn variant="primary" size="lg" onClick={() => onNavigate("our product")}>Explore All Products →</Btn>
          </div>
        )}
      </section>

      <Gallery />

      {/* STATS BANNER */}
      <div style={{ margin: "0 24px 70px" }} className="stats-banner-wrap">
        <div className="stats-banner" style={{ padding: "64px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 36, textAlign: "center", position: "relative", zIndex: 2 }}>
            {[["12,000+", "Students Enrolled"], ["450+", "Courses Available"], ["85+", "Expert Instructors"], ["98%", "Satisfaction Rate"], ["5,000+", "Certifications Issued"]].map(([n, l], idx) => (
              <div key={idx} className="lms-float" style={{ animationDelay: `${idx * 0.2}s` }}>
                <div style={{ fontFamily: "sans-serif", fontSize: 26, fontWeight: 900, background: "linear-gradient(135deg,#fff,#06B6D4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{n}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,.7)", marginTop: 6, fontWeight: 500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* EXECUTIVE TESTIMONIALS */}
      <section style={{ padding: "20px 24px 70px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          <Badge type="info">Client Impact</Badge>
          <h2 style={{ fontFamily: "Syne", fontSize: 36, fontWeight: 800, margin: "14px 0 8px" }}>
            Trusted by Academic &amp; Enterprise Leaders
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 22 }}>
          {[
            {
              quote: "Zenelait LMS unified our live classes, online exams, and parent fee wallet into one effortless system. Our fee collection jumped to 98%.",
              name: "Dr. Meenakshi Sundaram",
              role: "Director, Horizon International Academy",
            },
            {
              quote: "From automated GST billing to multi-branch ERP reporting, Zenelait's software suite replaced four separate tools we used to pay for.",
              name: "Karthik Subramanian",
              role: "Managing Partner, Apex Edu & Retail Group",
            },
            {
              quote: "Parents love the instant attendance and certificate tracking. The 24/7 AI assistant has cut student support tickets in half.",
              name: "Priya Narayanan",
              role: "Principal, Vidya Vikas Senior Secondary",
            },
          ].map((t) => (
            <TiltCard key={t.name} className="interactive-card" style={{ padding: 28, background: T.bg2, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ color: "#D4AF37", fontSize: 13, letterSpacing: 3, marginBottom: 14 }}>★★★★★</div>
                <p style={{ fontSize: 13.5, color: T.text, lineHeight: 1.75, marginBottom: 20, fontStyle: "italic" }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 14 }}>
                <div style={{ fontFamily: "Syne", fontSize: 14.5, fontWeight: 800 }}>{t.name}</div>
                <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>{t.role}</div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* FINAL CONVERSION CTA */}
      <section style={{ padding: "20px 24px 40px", maxWidth: 1100, margin: "0 auto" }}>
        <TiltCard className="interactive-card" style={{ padding: "54px 32px", background: T.bg2, textAlign: "center", border: "1px solid rgba(212, 175, 55, 0.32)" }}>
          <Badge type="primary">Get Started Today</Badge>
          <h2 style={{ fontFamily: "Syne", fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 900, margin: "14px 0 12px" }}>
            Ready to Transform Your Institution?
          </h2>
          <p style={{ fontSize: 15, color: T.muted, maxWidth: 600, margin: "0 auto 28px", lineHeight: 1.7 }}>
            Launch your organization in minutes with a free demo or connect with our team for a custom deployment.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Btn variant="primary" size="lg" onClick={onLogin}>Launch Portal →</Btn>
            {showDemoBtn && (
              <Btn size="lg" onClick={onStartDemo} style={{ background: `linear-gradient(135deg, ${T.accent}, ${T.primaryL})`, border: "none", color: "#fff" }}>
                Start Free Demo 🚀
              </Btn>
            )}
            {onNavigate && (
              <Btn variant="ghost" size="lg" onClick={() => onNavigate("contact")}>Contact Us</Btn>
            )}
          </div>
        </TiltCard>
      </section>

      {/* INTERACTIVE WATCH DEMO MODAL */}
      {showTourModal && (
        <div
          onClick={() => setShowTourModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(6, 4, 15, 0.8)",
            backdropFilter: "blur(8px)",
            zIndex: 3500,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 640,
              background: T.bg2,
              border: `1px solid ${T.border}`,
              borderRadius: 20,
              padding: 32,
              boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <Badge type="info">Platform Walkthrough</Badge>
                <h3 style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 900, marginTop: 8 }}>How Zenelait LMS Works</h3>
              </div>
              <button
                onClick={() => setShowTourModal(false)}
                style={{ background: T.bg3, border: `1px solid ${T.border}`, color: T.text, width: 34, height: 34, borderRadius: "50%", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: "grid", gap: 14, marginBottom: 24 }}>
              {[
                ["1. Create Your Organization", "Launch your campus workspace in 60 seconds with your Super Admin credentials."],
                ["2. Add Courses, Faculty & Students", "Upload video lectures, PDFs, schedules, and conduct AI-graded online exams."],
                ["3. Connect Parents & Automate Fees", "Parents track attendance and pay fees via Razorpay & Parent Wallet with instant receipts."],
                ["4. Issue Verified Certificates", "Students earn auto-generated, verifiable digital certificates upon course completion."],
              ].map(([title, desc]) => (
                <div key={title} style={{ background: T.bg3, border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 16px" }}>
                  <div style={{ fontFamily: "Syne", fontSize: 15, fontWeight: 800, color: T.accent, marginBottom: 4 }}>{title}</div>
                  <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.55 }}>{desc}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
              <Btn variant="ghost" onClick={() => setShowTourModal(false)}>Close</Btn>
              {showDemoBtn && (
                <Btn variant="primary" onClick={() => { setShowTourModal(false); onStartDemo(); }}>Start Free Demo 🚀</Btn>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── GET IN TOUCH (ULTRA SUPER ADMIN DIRECT QUERY) ───────────────────────────
export const GetInTouch = () => {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Get In Touch Inquiry",
    message: "",
  });

  const handleChange = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!form.email.includes("@")) e.email = "Enter a valid email address";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (form.phone.replace(/\D/g, "").length < 10)
      e.phone = "Enter a valid phone number";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSend = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      const payload = {
        ...form,
        isForUltraSuperAdmin: true
      };
      const response = await submitContactMessage(payload);
      setSent(true);

      const phoneNum = response.ultraSuperAdminPhone || "919876543210";
      const formattedPhone = phoneNum.replace(/[^\d]/g, "");
      const whatsappText = `Hello, I'm reaching out from Zenelait InfoTech.\n\n*Name:* ${form.name}\n*Email:* ${form.email}\n*Phone:* ${form.phone}\n*Subject:* ${form.subject}\n*Message:* ${form.message}`;
      const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(whatsappText)}`;

      window.open(whatsappUrl, "_blank");
    } catch (err) {
      alert("Failed to send message: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: "100%",
    background: T.bg3,
    border: `1.5px solid ${errors[field] ? "#ef4444" : T.border}`,
    borderRadius: 10,
    padding: "12px 16px",
    fontSize: 13.5,
    color: T.text,
    outline: "none",
    fontFamily: "DM Sans",
    boxSizing: "border-box",
    transition: "border-color 0.3s ease"
  });

  const errTxt = (field) =>
    errors[field] ? (
      <div style={{ fontSize: 11, color: "#ef4444", marginTop: 6, fontWeight: 600 }}>
        ⚠ {errors[field]}
      </div>
    ) : null;

  return (
    <section style={{ padding: "80px 24px 100px", maxWidth: 900, margin: "0 auto", position: "relative" }}>
      <div style={{ textAlign: "center", marginBottom: 50 }}>
        <Badge type="info">Get In Touch</Badge>
        <h2 style={{ fontFamily: "Syne", fontSize: 36, fontWeight: 800, margin: "14px 0", letterSpacing: "-0.5px" }}>Direct line to Ultra Super Admin</h2>
        <p style={{ fontSize: 15, color: T.muted }}>
          Have a question or request? Submit below to reach the Platform Ultra Super Admin directly.
        </p>
      </div>

      <TiltCard style={{ padding: 36, background: T.bg2, maxWidth: 650, margin: "0 auto" }}>
        {!sent ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", marginBottom: 6, color: T.muted, letterSpacing: "0.8px" }}>Your Name *</label>
                <input value={form.name} onChange={handleChange("name")} placeholder="Full Name" style={inputStyle("name")} />
                {errTxt("name")}
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", marginBottom: 6, color: T.muted, letterSpacing: "0.8px" }}>Email Address *</label>
                <input type="email" value={form.email} onChange={handleChange("email")} placeholder="your@email.com" style={inputStyle("email")} />
                {errTxt("email")}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", marginBottom: 6, color: T.muted, letterSpacing: "0.8px" }}>Phone Number *</label>
                <input value={form.phone} onChange={handleChange("phone")} placeholder="+91 98765 43210" style={inputStyle("phone")} />
                {errTxt("phone")}
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", marginBottom: 6, color: T.muted, letterSpacing: "0.8px" }}>Subject</label>
                <input value={form.subject} onChange={handleChange("subject")} placeholder="Regarding..." style={inputStyle("subject")} />
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", marginBottom: 6, color: T.muted, letterSpacing: "0.8px" }}>Message</label>
              <textarea rows={4} value={form.message} onChange={handleChange("message")} placeholder="Write your message here..." style={{ ...inputStyle("message"), resize: "vertical" }} />
            </div>

            <Btn full onClick={handleSend} disabled={loading}>
              {loading ? "Sending..." : "Submit Inquiry & Open WhatsApp →"}
            </Btn>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 44, color: T.accentG, marginBottom: 16 }}>✓</div>
            <h3 style={{ fontFamily: "Syne", fontWeight: 800, color: "#fff", marginBottom: 8 }}>Inquiry Processed!</h3>
            <p style={{ color: T.muted, fontSize: 14, marginBottom: 20 }}>
              Your inquiry has been stored. You should have also been redirected to WhatsApp to chat directly.
            </p>
            <Btn onClick={() => {
              setForm({ name: "", email: "", phone: "", subject: "Get In Touch Inquiry", message: "" });
              setSent(false);
            }}>
              Send Another
            </Btn>
          </div>
        )}
      </TiltCard>
    </section>
  );
};

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
export const About = () => (
  <div className="about-page animated-fade-in" style={{ position: "relative" }}>
    <div className="lms-glow-orb purple" style={{ top: "10%", right: "5%" }} />
    <div style={{ textAlign: "center", marginBottom: 56 }}>
      <Badge type="primary">About Us</Badge>
      <h2 className="about-heading">About Zenelait InfoTech</h2>
      <p style={{ fontSize: 15, color: T.muted, marginTop: 10 }}>Pioneering digital education ecosystems since 2018</p>
    </div>

    <div className="about-grid">
      {/* Mission Card */}
      <TiltCard className="interactive-card" style={{ padding: 0, overflow: "hidden", background: T.bg2 }}>
        <div style={{ background: `linear-gradient(135deg, ${T.primary}18, ${T.accentG}10)`, padding: "26px 30px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 16 }}>
          <div className="lms-float" style={{ color: T.accentG }}>{Icons.target(T.accentG)}</div>
          <h3 style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 800, margin: 0 }}>Our Mission</h3>
        </div>
        <div style={{ padding: "30px" }}>
          <p style={{ fontSize: 14.5, color: T.muted, lineHeight: 1.85, marginBottom: 24, textAlign: "justify" }}>
            Zenelait InfoTech Academy is dedicated to delivering world-class education through robust software environments.
            We believe every student deserves seamless entry into tech learning spaces regardless of geographical borders.
          </p>
          {["Accredited modern portfolios", "Industry-aligned practical code projects", "Dedicated workspace placements", "24/7 online feedback cycles"].map((item, idx) => (
            <div key={idx} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
              <span style={{
                width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                background: `${T.accentG}18`, border: `1px solid ${T.accentG}30`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: T.accentG, fontSize: 12, marginTop: 1, fontWeight: "bold"
              }}>✓</span>
              <span style={{ fontSize: 14, color: T.text, lineHeight: 1.5 }}>{item}</span>
            </div>
          ))}
        </div>
      </TiltCard>

      {/* Vision Card */}
      <TiltCard className="interactive-card" style={{ padding: 0, overflow: "hidden", background: T.bg2 }}>
        <div style={{ background: `linear-gradient(135deg, ${T.accent}18, ${T.primary}10)`, padding: "26px 30px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 16 }}>
          <div className="lms-float" style={{ color: T.accent }}>{Icons.star(T.accent)}</div>
          <h3 style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 800, margin: 0 }}>Our Vision</h3>
        </div>
        <div style={{ padding: "30px" }}>
          <p style={{ fontSize: 14.5, color: T.muted, lineHeight: 1.85, marginBottom: 26, textAlign: "justify" }}>
            To build India's most scalable, secure, and intuitive EdTech environment, seamlessly bridging the gap between student aspirations, parental visibility, and classroom productivity.
          </p>
          <div className="about-stats-grid">
            {[["2022", "Founded"], ["15+", "Departments"], ["30+", "Staff Members"], ["20+", "Awards Won"]].map(([v, l], idx) => (
              <div key={idx} className="lms-float" style={{
                background: T.bg3, borderRadius: 12, padding: "20px 10px",
                textAlign: "center", border: `1px solid ${T.border}`,
                animationDelay: `${idx * 0.15}s`
              }}>
                <div style={{ fontFamily: "Syne", fontSize: 30, fontWeight: 900, color: T.accent, lineHeight: 1.1 }}>{v}</div>
                <div style={{ fontSize: 11, color: T.muted, marginTop: 6, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </TiltCard>
    </div>

    {/* Responsive styles */}
    <style>{`
      .about-page {
        padding: 80px 24px 100px;
        max-width: 1200px;
        margin: 0 auto;
      }
      .about-heading {
        font-family: Syne;
        font-size: 42px;
        font-weight: 800;
        margin: 14px 0 0;
      }
      .about-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
      }
      .about-stats-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
      }
      @media (max-width: 768px) {
        .about-page {
          padding: 40px 16px 80px;
        }
        .about-heading {
          font-size: 32px !important;
        }
        .about-grid {
          grid-template-columns: 1fr !important;
          gap: 24px;
        }
      }
    `}</style>
  </div>
);

// ─── ACADEMICS PAGE ───────────────────────────────────────────────────────────
export const Academics = () => (
  <div style={{ padding: "80px 24px 100px", maxWidth: 1200, margin: "0 auto", position: "relative" }}>
    <div className="lms-glow-orb cyan" style={{ top: "15%", left: "5%" }} />
    <div style={{ textAlign: "center", marginBottom: 60, position: "relative", zIndex: 2 }}>
      <Badge type="primary">Academics</Badge>
      <h2 style={{ fontFamily: "Syne", fontSize: 40, fontWeight: 800, margin: "14px 0", letterSpacing: "-0.5px" }}>Our Core Tech Curriculum</h2>
      <p style={{ fontSize: 16, color: T.muted }}>Comprehensive, industry-aligned training paths crafted for career advancement</p>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 26, position: "relative", zIndex: 2 }}>
      {[
        { icon: Icons.code, title: "Full Stack Web Development", hrs: 120, enrolled: 1240, price: "₹12,000", badge: "info", color: T.accent },
        { icon: Icons.analytics, title: "Data Science & Machine Learning", hrs: 160, enrolled: 980, price: "₹15,000", badge: "success", color: T.accentG },
        { icon: Icons.mobile, title: "Mobile App Development", hrs: 100, enrolled: 760, price: "₹10,000", badge: "primary", color: T.primaryL },
        { icon: Icons.shield, title: "Cyber Security Fundamentals", hrs: 90, enrolled: 620, price: "₹11,000", badge: "danger", color: T.accentR },
        { icon: Icons.palette, title: "UI/UX Design Masterclass", hrs: 80, enrolled: 540, price: "₹8,000", badge: "warning", color: T.accentY },
        { icon: Icons.cloud, title: "Cloud Computing & DevOps", hrs: 140, enrolled: 890, price: "₹13,000", badge: "info", color: T.accent },
      ].map((c, idx) => (
        <TiltCard key={idx} className="interactive-card" style={{ overflow: "hidden", padding: 0, background: T.bg2 }}>
          <div style={{ height: 130, background: `linear-gradient(135deg, ${T.bg3}, ${T.card2})`, display: "flex", alignItems: "center", justifyContent: "center", color: c.color }}>
            <div className="lms-float" style={{ transform: "scale(1.3)", animationDelay: `${idx * 0.1}s` }}>
              {c.icon(c.color)}
            </div>
          </div>
          <div style={{ padding: 22 }}>
            <h4 style={{ fontWeight: 800, fontSize: 16, fontFamily: "Syne", marginBottom: 10 }}>{c.title}</h4>
            <div style={{ display: "flex", gap: 16, fontSize: 12, color: T.muted, marginBottom: 16 }}>
              <span>⏱ {c.hrs} Hours</span>
              <span>👥 {c.enrolled.toLocaleString()} Students</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Badge type={c.badge}>ACTIVE PATH</Badge>
              <span style={{ fontWeight: 800, color: T.accent, fontSize: 16 }}>{c.price}</span>
            </div>
          </div>
        </TiltCard>
      ))}
    </div>
  </div>
);

// ─── ACHIEVEMENTS PAGE ────────────────────────────────────────────────────────
export const Achievements = () => (
  <div style={{ padding: "80px 24px 100px", maxWidth: 1200, margin: "0 auto", position: "relative" }}>
    <div className="lms-glow-orb purple" style={{ bottom: "10%", left: "5%" }} />
    <div style={{ textAlign: "center", marginBottom: 60 }}>
      <Badge type="warning">Achievements</Badge>
      <h2 style={{ fontFamily: "Syne", fontSize: 40, fontWeight: 800, margin: "14px 0", letterSpacing: "-0.5px" }}>Our Milestones & Recognition</h2>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 26 }}>
      {[
        { icon: Icons.trophy, title: "Best EdTech Platform 2026", sub: "National Software & Learning Technology Summit", color: T.accentY },
        { icon: Icons.medal, title: "Top 10 Learning Ecosystems", sub: "Global EdTech Enterprise Alliance", color: T.accent },
        { icon: Icons.lightbulb, title: "Excellence in LMS Innovation", sub: "NASSCOM Digital Infrastructure Award", color: T.accentG },
        { icon: Icons.shield, title: "ISO 9001:2015 Certified", sub: "Premium Systems & Data Infrastructure", color: T.primaryL },
        { icon: Icons.cert, title: "5000+ Verified Credentials", sub: "Industry-recognized achievements distributed", color: T.accent },
        { icon: Icons.rocket, title: "Next-Gen EdTech Accelerator", sub: "Pioneering interactive student portals", color: T.accentR },
      ].map((a, idx) => (
        <TiltCard key={idx} className="interactive-card" style={{ textAlign: "center", padding: 36, background: T.bg2 }}>
          <div style={{ color: a.color, display: "flex", justifyContent: "center", marginBottom: 20 }} className="lms-float">
            {a.icon(a.color)}
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 800, fontFamily: "Syne", marginBottom: 8 }}>{a.title}</h3>
          <p style={{ fontSize: 13.5, color: T.muted, lineHeight: 1.5 }}>{a.sub}</p>
        </TiltCard>
      ))}
    </div>
  </div>
);

// ─── MEMBERS PAGE ─────────────────────────────────────────────────────────────
export const Members = () => (
  <div className="animated-fade-in" style={{ padding: "80px 24px 100px", maxWidth: 1200, margin: "0 auto", position: "relative" }}>
    <div className="lms-glow-orb purple" style={{ top: "15%", right: "8%" }} />
    <div style={{ textAlign: "center", marginBottom: 60 }}>
      <Badge type="info">Our Team</Badge>
      <h2 style={{ fontFamily: "Syne", fontSize: 40, fontWeight: 800, margin: "14px 0", letterSpacing: "-0.5px" }}>Zenelait InfoTech Team</h2>
      <p style={{ fontSize: 16, color: T.muted, maxWidth: 640, margin: "0 auto" }}>Meet the systems architects, UI designers, and engineering leaders shaping next-generation EdTech platforms.</p>
    </div>

    <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 24, color: T.accent, fontFamily: "Syne", textTransform: "uppercase", letterSpacing: "1px" }}>Leadership</h3>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24, marginBottom: 54 }}>
      {[
        { n: "Praveen", r: "Chief Executive Officer (CEO)", d: "Executive Strategy & Growth", icon: Icons.rocket },
        { n: "Firdous", r: "General Manager", d: "Operations & Business Strategy", icon: Icons.briefcase },
      ].map((m, idx) => (
        <TiltCard key={idx} className="member-card" style={{ textAlign: "center", padding: 32, position: "relative", background: T.bg2 }}>
          <div style={{ position: "absolute", top: 16, right: 16, color: T.accent }}>
            {m.icon(T.accent)}
          </div>
          <Avatar name={m.n} size={84} color={T.primary} />
          <div style={{ fontWeight: 800, fontSize: 18, fontFamily: "Syne", marginTop: 18 }}>{m.n}</div>
          <div style={{ fontSize: 13, color: T.accent, fontWeight: 700, marginTop: 8 }}>{m.r}</div>
          <div style={{ fontSize: 12, color: T.muted, marginTop: 4 }}>{m.d}</div>
        </TiltCard>
      ))}
    </div>

    <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 24, color: T.primaryL, fontFamily: "Syne", textTransform: "uppercase", letterSpacing: "1px" }}>Engineering & Operations</h3>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 }}>
      {[
        { n: "Sathiyaseelan", r: "Software Engineer", d: "Backend Systems & Database Design" },
        { n: "Sanjay", r: "Lead Frontend Engineer", d: "UI/UX & Interactive Design" },
        { n: "Vignesh", r: "DevOps Architect", d: "Cloud Deployments & Security" },
        { n: "Abirami", r: "HR Manager", d: "Talent Acquisition & Relations" },
        { n: "annamalai", r: "software developer intern", d: "System Automation & Testing" },
      ].map((m, idx) => (
        <TiltCard key={idx} className="member-card" style={{ textAlign: "center", padding: 26, background: T.bg2 }}>
          <Avatar name={m.n} size={68} color={T.accentG} />
          <div style={{ fontWeight: 800, fontSize: 16, fontFamily: "Syne", marginTop: 16 }}>{m.n}</div>
          <div style={{ fontSize: 12, color: T.primaryL, fontWeight: 700, marginTop: 6 }}>{m.r}</div>
          <div style={{ fontSize: 11.5, color: T.muted, marginTop: 4 }}>{m.d}</div>
        </TiltCard>
      ))}
    </div>
  </div>
);

// ─── GALLERY PAGE ─────────────────────────────────────────────────────────────
export const Gallery = () => {
  const images = [
    { src: "/images/gallery1.png", title: "Zenelait HQ", desc: "Our collaborative workspace infrastructure." },
    { src: "/images/gallery2.png", title: "Team Collaborations", desc: "Interactive alignments and architecture design." },
    { src: "/images/gallery3.png", title: "Dev Engineering", desc: "Writing optimized software components." },
    { src: "/images/portfolio1.png", title: "", desc: "Sustaining responsive APIs under heavy loads." },
  ];

  return (
    <div className="animated-fade-in" style={{ padding: "80px 24px 100px", maxWidth: 1200, margin: "0 auto", position: "relative" }}>
      <div className="lms-glow-orb cyan" style={{ top: "10%", left: "5%" }} />
      <div style={{ textAlign: "center", marginBottom: 60, position: "relative", zIndex: 2 }}>
        <Badge type="success">Gallery</Badge>
        <h2 style={{ fontFamily: "Syne", fontSize: 40, fontWeight: 800, margin: "14px 0", letterSpacing: "-0.5px" }}>Life at Zenelait InfoTech</h2>
        <p style={{ fontSize: 16, color: T.muted, maxWidth: 600, margin: "0 auto" }}>Take a glance inside our engineering environments, design workspaces, and infrastructure layouts.</p>
      </div>
      <div className="gallery-grid" style={{ position: "relative", zIndex: 2 }}>
        {images.map((img, i) => (
          <TiltCard key={i} className="gallery-card" style={{ padding: 0, overflow: "hidden" }}>
            <img src={img.src} alt={img.title} className="gallery-img" />
            <div className="gallery-overlay">
              <div className="gallery-title">{img.title}</div>
              <div className="gallery-desc">{img.desc}</div>
            </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
};

// ─── CONTACT PAGE ─────────────────────────────────────────────────────────────
export const Contact = () => {
  const [orgs, setOrgs] = useState([]);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    organizationId: "",
  });

  useEffect(() => {
    getOrganizations()
      .then((data) => {
        setOrgs(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error("Failed to load organizations:", err));
  }, []);

  const f = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.organizationId) e.organizationId = "Organization is required";
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!form.email.includes("@")) e.email = "Enter a valid email address";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (form.phone.replace(/\D/g, "").length < 10)
      e.phone = "Enter a valid phone number";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSend = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      await submitContactMessage(form);
      setSent(true);
    } catch (err) {
      alert("Failed to send message: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: "100%",
    background: T.bg3,
    border: `1.5px solid ${errors[field] ? "#ef4444" : T.border}`,
    borderRadius: 10,
    padding: "12px 16px",
    fontSize: 13.5,
    color: T.text,
    outline: "none",
    fontFamily: "DM Sans",
    boxSizing: "border-box",
    transition: "border-color 0.3s ease"
  });

  const errTxt = (field) =>
    errors[field] ? (
      <div style={{ fontSize: 11, color: "#ef4444", marginTop: 6, fontWeight: 600 }}>
        ⚠ {errors[field]}
      </div>
    ) : null;

  return (
    <div className="contact-container">
      <div className="contact-header">
        <Badge type="info">Contact</Badge>
        <h2>Get In Touch</h2>
        <p>
          Need assistance? Send us a message and our administration team will follow up promptly.
        </p>
      </div>

      <div className="contact-grid">
        {/* Left Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            {
              icon: Icons.target(T.accent),
              label: "Address",
              val: "Zenelait InfoTech, Anna Salai, Chennai, Tamil Nadu - 600002",
            },
            { icon: Icons.mobile(T.accent), label: "Phone", val: "+91 98765 43210" },
            { icon: Icons.chat(T.accent), label: "Email", val: "info@zenelaitinfotech.com" },
            {
              icon: Icons.briefcase(T.accent),
              label: "Office Hours",
              val: "Mon–Sat: 9:00 AM – 6:00 PM",
            },
          ].map((c, idx) => (
            <div key={idx} className="contact-info-item">
              <div className="contact-icon">{c.icon}</div>
              <div>
                <div className="contact-label">{c.label}</div>
                <div className="contact-value">{c.val}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <TiltCard className="contact-card" style={{ padding: 32, background: T.bg2 }}>
          <h3>Send a Message</h3>

          {!sent ? (
            <>
              <div className="field">
                <label>Organization *</label>
                <select
                  value={form.organizationId}
                  onChange={f("organizationId")}
                  style={inputStyle("organizationId")}
                >
                  <option value="" style={{ background: T.bg3, color: T.text }}>-- Select Organization --</option>
                  {orgs.map((org) => (
                    <option key={org.id} value={org.id} style={{ background: T.bg3, color: T.text }}>
                      {org.name}
                    </option>
                  ))}
                </select>
                {errTxt("organizationId")}
              </div>

              <div className="field">
                <label>Your Name *</label>
                <input
                  value={form.name}
                  onChange={f("name")}
                  placeholder="Enter your full name"
                  style={inputStyle("name")}
                />
                {errTxt("name")}
              </div>

              <div className="field">
                <label>Email Address *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={f("email")}
                  placeholder="your@email.com"
                  style={inputStyle("email")}
                />
                {errTxt("email")}
              </div>

              <div className="field">
                <label>Phone Number *</label>
                <input
                  value={form.phone}
                  onChange={f("phone")}
                  placeholder="+91 98765 43210"
                  style={inputStyle("phone")}
                />
                {errTxt("phone")}
              </div>

              <div className="field">
                <label>Subject</label>
                <input
                  value={form.subject}
                  onChange={f("subject")}
                  placeholder="What is this regarding?"
                  style={inputStyle("subject")}
                />
              </div>

              <div className="field">
                <label>Message</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={f("message")}
                  placeholder="Write your message here..."
                  style={{ ...inputStyle("message"), resize: "vertical" }}
                />
              </div>

              <Btn full onClick={handleSend} disabled={loading}>
                {loading ? "Sending..." : "Send Message →"}
              </Btn>
            </>
          ) : (
            <div className="success-box">
              <div className="success-icon" style={{ fontSize: 44, color: T.accentG, marginBottom: 16 }}>✓</div>
              <h3>Message Sent!</h3>
              <p style={{ color: T.muted, fontSize: 14, marginBottom: 20 }}>
                Your query has been recorded. Our administrative desk will respond shortly.
              </p>
              <Btn
                onClick={() => {
                  setForm({
                    name: "",
                    email: "",
                    phone: "",
                    subject: "",
                    message: "",
                    organizationId: "",
                  });
                  setSent(false);
                }}
              >
                Send Another
              </Btn>
            </div>
          )}
        </TiltCard>
      </div>

      <style>{`
        .contact-container {
          padding: 80px 24px;
          max-width: 1100px;
          margin: auto;
          position: relative;
        }

        .contact-header {
          text-align: center;
          margin-bottom: 50px;
        }

        .contact-header h2 {
          font-size: 40px;
          font-family: Syne;
          font-weight: 800;
          margin: 12px 0;
        }

        .contact-header p {
          font-size: 15px;
          color: ${T.muted};
        }

        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1.4fr;
          gap: 36px;
        }

        .contact-info-item {
          display: flex;
          gap: 16px;
          align-items: center;
          padding: 16px 20px;
          background: ${T.bg2};
          border: 1px solid ${T.border};
          border-radius: 12px;
          transition: all 0.3s ease;
        }
        .contact-info-item:hover {
          transform: translateX(6px);
          border-color: ${T.accent}50;
        }

        .contact-icon {
          width: 44px;
          height: 44px;
          background: ${T.accent}16;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .contact-label {
          font-weight: 700;
          font-size: 14px;
          color: ${T.text};
        }

        .contact-value {
          font-size: 13px;
          color: ${T.muted};
          margin-top: 2px;
        }

        .field {
          margin-bottom: 16px;
        }

        .field label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          display: block;
          margin-bottom: 6px;
          color: ${T.muted};
          letter-spacing: 0.8px;
        }

        .success-box {
          text-align: center;
          padding: 30px 0;
        }

        @media (max-width: 768px) {
          .contact-container {
            padding: 40px 16px;
          }

          .contact-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

// ─── PUBLIC WEBSITE WRAPPER ───────────────────────────────────────────────────
const PAGE_COMPONENTS = { home: Home, service: Service, "our product": OurProduct, about: About, academics: Academics, achievements: Achievements, members: Members, gallery: Gallery, contact: Contact };

const PublicWebsite = ({ onGoToLogin }) => {
  const [pubPage, setPubPage] = useState("home");
  const [showContactDrawer, setShowContactDrawer] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [showDemoBtn, setShowDemoBtn] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const wrapperRef = useRef(null);

  const handleNavigate = (page) => {
    setPubPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const demoCreated = localStorage.getItem("lms_demo_created");
    if (demoCreated === "true") {
      setShowDemoBtn(false);
    }
  }, []);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setScrollProgress(Math.min(100, (scrollTop / maxScroll) * 100));
        if (wrapperRef.current) {
          wrapperRef.current.style.setProperty("--scroll-y", `${scrollTop}px`);
        }
        rafId = null;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pubPage]);

  const PageComp = PAGE_COMPONENTS[pubPage] || Home;

  return (
    <div ref={wrapperRef} style={{ background: "transparent", color: T.text, minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
      {/* Luxury Scroll Progress Line */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: 3,
          width: `${scrollProgress}%`,
          background: `linear-gradient(90deg, #D4AF37, ${T.accent}, ${T.primaryL})`,
          boxShadow: "0 0 12px rgba(212, 175, 55, 0.65)",
          zIndex: 1300,
          transition: "width 0.08s linear",
          pointerEvents: "none",
        }}
      />
      {/* Fixed Happy School Children Background with Video-Like 3D Ken Burns Motion */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        <div
          className="lms-video-bg-motion"
          style={{
            position: "absolute",
            inset: "-4%",
            backgroundImage: 'url("/school-children-bg.jpg")',
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className="lms-bg-veil"
          style={{
            position: "absolute",
            inset: 0,
          }}
        />
        {/* 3D Floating Cinematic Stage */}
        <div className="lms-3d-stage">
          <div className="lms-3d-ring lms-3d-ring-1" />
          <div className="lms-3d-ring lms-3d-ring-2" />
          <div className="lms-3d-prism" />
          <div className="lms-light-sweep" />
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <PublicNav current={pubPage} onNavigate={handleNavigate} onGoToLogin={onGoToLogin} showDemoBtn={showDemoBtn} onStartDemo={() => setShowDemoModal(true)} />
        <div key={pubPage} style={{ paddingTop: 70, perspective: "1400px" }}>
          <PageComp onLogin={onGoToLogin} showDemoBtn={showDemoBtn} onStartDemo={() => setShowDemoModal(true)} onNavigate={handleNavigate} />
        </div>
        <PublicFooter onNavigate={handleNavigate} />
      </div>

      <DemoModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
        onSuccess={() => {
          setShowDemoBtn(false);
          localStorage.setItem("lms_demo_created", "true");
          onGoToLogin();
        }}
      />

      {/* Floating Highlight Contact Button */}
      {pubPage === "home" && (
        <button
          onClick={() => setShowContactDrawer(true)}
          className="floating-contact-btn"
          style={{
            position: "fixed",
            right: 0,
            top: "40%",
            transform: "translateY(-50%)",
            background: `linear-gradient(135deg, ${T.primary}, ${T.accent})`,
            border: "none",
            borderLeft: `2.5px solid ${T.accent}`,
            color: "#fff",
            padding: "18px 12px",
            borderTopLeftRadius: 16,
            borderBottomLeftRadius: 16,
            cursor: "pointer",
            boxShadow: "0 8px 30px rgba(124, 58, 237, 0.4)",
            zIndex: 1100,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            writingMode: "vertical-rl",
            textTransform: "uppercase",
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: "1.5px",
            transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
          }}
        >
          <span style={{ fontSize: 16, writingMode: "horizontal-tb", marginBottom: 4 }}>💬</span>
          Get In Touch
        </button>
      )}

      {/* Slide-out Contact Drawer Backdrop */}
      {showContactDrawer && (
        <div
          onClick={() => setShowContactDrawer(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(6, 4, 15, 0.65)",
            backdropFilter: "blur(6px)",
            zIndex: 2000,
            animation: "fadeIn 0.3s ease"
          }}
        />
      )}

      {/* Contact Drawer Panel */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          maxWidth: 540,
          background: "rgba(10, 8, 22, 0.96)",
          backdropFilter: "blur(30px)",
          borderLeft: `1px solid ${T.border}`,
          boxShadow: "-10px 0 40px rgba(0,0,0,0.6)",
          zIndex: 2100,
          transform: showContactDrawer ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto"
        }}
      >
        {/* Drawer Header */}
        <div style={{ padding: "22px 30px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>💬</span>
            <span style={{ fontFamily: "Syne", fontSize: 18, fontWeight: 900, color: "#fff" }}>Get In Touch</span>
          </div>
          <button
            onClick={() => setShowContactDrawer(false)}
            style={{
              background: "rgba(255,255,255,.05)",
              border: `1px solid ${T.border}`,
              color: T.muted,
              width: 32,
              height: 32,
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.color = "#fff"}
            onMouseLeave={e => e.currentTarget.style.color = T.muted}
          >
            ✕
          </button>
        </div>

        {/* Drawer Content */}
        <div style={{ flex: 1, padding: "12px 10px 40px" }}>
          <GetInTouch />
        </div>
      </div>

      <style>{`
        /* --- Ambient Blurs --- */
        .lms-glow-orb {
          position: absolute;
          width: 320px;
          height: 320px;
          border-radius: 50%;
          filter: blur(120px);
          pointer-events: none;
          z-index: 1;
          opacity: 0.25;
          animation: driftOrb 12s infinite alternate ease-in-out;
        }
        .lms-glow-orb.purple {
          background: ${T.primary};
        }
        .lms-glow-orb.cyan {
          background: ${T.accent};
          animation-delay: -6s;
        }

        @keyframes driftOrb {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(40px, -30px) scale(1.1); }
          100% { transform: translate(-20px, 40px) scale(0.9); }
        }

        /* --- General & Cinematic 3D Video-Like Animations --- */
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: perspective(1200px) translate3d(0, 32px, -40px) rotateX(4deg);
          }
          to {
            opacity: 1;
            transform: perspective(1200px) translate3d(0, 0, 0) rotateX(0deg);
          }
        }
        @keyframes kenBurns3D {
          0% { transform: scale(1) translate3d(0, 0, 0); }
          50% { transform: scale(1.08) translate3d(-1.5%, -1%, 0); }
          100% { transform: scale(1.03) translate3d(1.2%, 0.8%, 0); }
        }
        @keyframes orbit3DRing1 {
          0% { transform: translate3d(0, 0, 0) rotateX(68deg) rotateY(12deg) rotateZ(0deg); }
          50% { transform: translate3d(20px, -25px, 40px) rotateX(60deg) rotateY(-18deg) rotateZ(180deg); }
          100% { transform: translate3d(0, 0, 0) rotateX(68deg) rotateY(12deg) rotateZ(360deg); }
        }
        @keyframes orbit3DRing2 {
          0% { transform: translate3d(0, 0, 0) rotateX(72deg) rotateY(-20deg) rotateZ(360deg); }
          50% { transform: translate3d(-25px, 20px, -30px) rotateX(64deg) rotateY(16deg) rotateZ(180deg); }
          100% { transform: translate3d(0, 0, 0) rotateX(72deg) rotateY(-20deg) rotateZ(0deg); }
        }
        @keyframes prism3DFloat {
          0% { transform: translate3d(0, 0, 0) rotateX(18deg) rotateY(0deg) rotateZ(0deg); }
          50% { transform: translate3d(-18px, -28px, 60px) rotateX(34deg) rotateY(180deg) rotateZ(12deg); }
          100% { transform: translate3d(0, 0, 0) rotateX(18deg) rotateY(360deg) rotateZ(0deg); }
        }
        @keyframes lightSweep {
          0% { transform: translateX(-120%) skewX(-22deg); opacity: 0; }
          20% { opacity: 0.35; }
          50% { opacity: 0.15; }
          100% { transform: translateX(220%) skewX(-22deg); opacity: 0; }
        }
        @keyframes card3DBreathe {
          0%, 100% { transform: perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
          33% { transform: perspective(1000px) translate3d(0, -5px, 8px) rotateX(1.5deg) rotateY(-1.5deg); }
          66% { transform: perspective(1000px) translate3d(0, -3px, 4px) rotateX(-1.2deg) rotateY(1.5deg); }
        }
        @keyframes floatEffect {
          0% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -10px, 14px); }
          100% { transform: translate3d(0, 0px, 0); }
        }
        @keyframes floatEffectSlow {
          0% { transform: translate3d(0, 0px, 0) rotateY(0deg) rotateZ(0deg); }
          50% { transform: translate3d(0, -14px, 18px) rotateY(4deg) rotateZ(2deg); }
          100% { transform: translate3d(0, 0px, 0) rotateY(0deg) rotateZ(0deg); }
        }
        @keyframes pulseDot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.4; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        .lms-bg-veil {
          background: ${T.bg};
          opacity: 0.72;
          transition: opacity 0.35s ease;
        }
        :root[data-theme="bright"] .lms-bg-veil {
          opacity: 0;
        }
        :root[data-theme="bright"] .lms-3d-prism {
          backdrop-filter: none;
        }

        .lms-video-bg-motion {
          animation: kenBurns3D 22s ease-in-out infinite alternate;
          will-change: transform;
        }
        .lms-3d-stage {
          position: absolute;
          inset: 0;
          perspective: 1200px;
          transform-style: preserve-3d;
          transform: translate3d(0, calc(var(--scroll-y, 0px) * -0.05), 0);
          pointer-events: none;
          overflow: hidden;
        }
        @keyframes marquee3D {
          0% { transform: perspective(1200px) rotateX(4deg) translate3d(0, 0, 0); }
          100% { transform: perspective(1200px) rotateX(4deg) translate3d(-50%, 0, 0); }
        }
        .lms-3d-marquee {
          display: flex;
          gap: 20px;
          width: max-content;
          animation: marquee3D 34s linear infinite;
          transform-style: preserve-3d;
        }
        .lms-3d-marquee:hover {
          animation-play-state: paused;
        }
        .lms-reel-card {
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.4s ease, box-shadow 0.4s ease;
        }
        .lms-reel-card:hover {
          transform: translate3d(0, -6px, 24px) scale(1.03);
          border-color: rgba(212, 175, 55, 0.55) !important;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.28), 0 0 22px rgba(212, 175, 55, 0.18) !important;
        }
        .lms-3d-ring {
          position: absolute;
          border-radius: 50%;
          border: 1.5px solid ${T.accent}35;
          box-shadow: 0 0 36px ${T.primary}22, inset 0 0 24px ${T.accent}18;
          transform-style: preserve-3d;
        }
        .lms-3d-ring-1 {
          width: 460px;
          height: 460px;
          top: 10%;
          right: -90px;
          animation: orbit3DRing1 18s linear infinite;
        }
        .lms-3d-ring-2 {
          width: 340px;
          height: 340px;
          bottom: 8%;
          left: -70px;
          border-color: ${T.primaryL}35;
          animation: orbit3DRing2 22s linear infinite;
        }
        .lms-3d-prism {
          position: absolute;
          width: 120px;
          height: 120px;
          top: 26%;
          left: 10%;
          border-radius: 24px;
          border: 1px solid ${T.accent}30;
          background: linear-gradient(135deg, ${T.primary}14, ${T.accent}10);
          backdrop-filter: blur(4px);
          animation: prism3DFloat 16s ease-in-out infinite;
        }
        .lms-light-sweep {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 28%;
          background: linear-gradient(90deg, transparent, ${T.accent}14, ${T.primaryL}14, transparent);
          animation: lightSweep 11s ease-in-out infinite;
        }

        .animated-fade-in {
          animation: fadeIn 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          transform-style: preserve-3d;
        }
        .lms-3d-section {
          transform-style: preserve-3d;
        }
        .lms-float {
          animation: floatEffect 4.5s ease-in-out infinite;
          display: inline-block;
        }
        .lms-float-slow {
          animation: floatEffectSlow 6s ease-in-out infinite;
        }

        /* --- Hover Cards & Interactive Elements --- */
        .interactive-card {
          border: 1px solid ${T.border} !important;
          backdrop-filter: blur(20px) saturate(140%);
          -webkit-backdrop-filter: blur(20px) saturate(140%);
          position: relative;
          overflow: hidden;
          animation: card3DBreathe 8s ease-in-out infinite;
        }
        .interactive-card:hover {
          animation-play-state: paused;
        }
        .interactive-card::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.08) 50%, transparent 70%);
          transform: translateX(-120%);
          transition: transform 0.8s ease;
          pointer-events: none;
        }
        .interactive-card:hover::after {
          transform: translateX(120%);
        }
        .feature-icon-box {
          transition: transform 0.4s ease;
        }
        .interactive-card:hover .feature-icon-box {
          transform: scale(1.12) rotate(6deg) translateZ(30px);
        }

        /* --- Stats Animated Grid --- */
        .stats-banner {
          background: linear-gradient(135deg, ${T.primaryD}, ${T.bg2});
          border-radius: 24px;
          border: 1px solid rgba(124, 58, 237, 0.2);
          position: relative;
          overflow: hidden;
        }
        .stats-banner::before {
          content: "";
          position: absolute;
          top: -50%; left: -50%; width: 200%; height: 200%;
          background: radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 60%);
          animation: floatEffectSlow 15s linear infinite;
          pointer-events: none;
        }

        /* --- Gallery Premium Styles --- */
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 24px;
        }
        .gallery-card {
          position: relative;
          aspect-ratio: 4/3;
          border-radius: 16px;
          border: 1px solid ${T.border};
          overflow: hidden;
          cursor: pointer;
          background: ${T.bg3};
        }
        .gallery-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .gallery-card:hover .gallery-img {
          transform: scale(1.12) translateZ(15px);
        }
        .gallery-overlay {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          background: linear-gradient(to top, rgba(6,4,15,0.96) 0%, rgba(6,4,15,0.5) 70%, transparent 100%);
          padding: 24px;
          color: #fff;
          opacity: 0;
          transform: translateY(12px) translateZ(25px);
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          pointer-events: none;
        }
        .gallery-card:hover .gallery-overlay {
          opacity: 1;
          transform: translateY(0) translateZ(25px);
        }
        .gallery-title {
          font-family: Syne;
          font-size: 16px;
          font-weight: 800;
          margin-bottom: 6px;
        }
        .gallery-desc {
          font-size: 12px;
          color: ${T.muted};
          line-height: 1.5;
        }

        /* --- Team Members premium styles --- */
        .member-card {
          border: 1px solid ${T.border} !important;
        }

        /* --- Moving Animated Gradient Heading --- */
        .lms-text-animated-gradient {
          font-family: 'Times New Roman', Times, serif;
          background: linear-gradient(120deg, ${T.white} 0%, ${T.accent} 25%, ${T.primaryL} 50%, ${T.accent} 75%, ${T.white} 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shineText 5s linear infinite, headingFloat 3.5s ease-in-out infinite alternate;
          display: inline-block;
        }

        .lms-stat-gradient {
          background: linear-gradient(135deg, ${T.accent}, ${T.primaryL});
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        :root[data-theme="bright"] .lms-text-animated-gradient {
          background: linear-gradient(120deg, #DC2626 0%, #09090B 30%, #059669 60%, #DC2626 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        :root[data-theme="bright"] .lms-stat-gradient {
          background: linear-gradient(135deg, #DC2626 0%, #09090B 50%, #059669 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        @keyframes shineText {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }

        @keyframes headingFloat {
          0% { transform: translateY(0); }
          100% { transform: translateY(-8px); }
        }

        /* --- Floating Contact Button Blinking/Pulsing --- */
        @keyframes contactBlink {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(6, 182, 212, 0.6), 0 8px 30px rgba(124, 58, 237, 0.4);
            border-color: rgba(6, 182, 212, 0.6);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(6, 182, 212, 0), 0 8px 30px rgba(124, 58, 237, 0.55);
            border-color: rgba(6, 182, 212, 1);
            transform: translateY(-52%) scale(1.04);
          }
        }
        .floating-contact-btn {
          animation: contactBlink 2.2s infinite ease-in-out;
        }
        .floating-contact-btn:hover {
          background: linear-gradient(135deg, ${T.accent}, ${T.primary}) !important;
          padding-right: 18px !important;
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

// ─── DEMO MODAL OVERLAY ───────────────────────────────────────────────────────
const DemoModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successInfo, setSuccessInfo] = useState(null);
  const [form, setForm] = useState({
    orgName: "",
    orgEmail: "",
    orgPhone: "",
    orgAddress: "",
    orgCity: "",
    orgCountry: "",
    orgDescription: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    adminGender: "Male",
    adminPhone: "",
  });

  const f = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.orgName.trim()) e.orgName = "Organization name is required";
    if (!form.orgEmail.trim()) e.orgEmail = "Organization email is required";
    else if (!form.orgEmail.includes("@")) e.orgEmail = "Enter a valid email address";
    
    if (!form.adminName.trim()) e.adminName = "Admin name is required";
    if (!form.adminEmail.trim()) e.adminEmail = "Admin email is required";
    else if (!form.adminEmail.includes("@")) e.adminEmail = "Enter a valid email address";
    
    if (!form.adminPassword.trim()) e.adminPassword = "Password is required";
    else if (form.adminPassword.length < 8) e.adminPassword = "Password must be at least 8 characters";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      await startDemo(form);
      setSuccessInfo({ email: form.adminEmail, password: form.adminPassword });
    } catch (err) {
      alert("Failed to start demo: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputStyle = (field) => ({
    width: "100%",
    background: T.bg3,
    border: `1.5px solid ${errors[field] ? "#ef4444" : T.border}`,
    borderRadius: 10,
    padding: "10px 14px",
    fontSize: 13,
    color: T.text,
    outline: "none",
    fontFamily: "DM Sans",
    boxSizing: "border-box",
    transition: "border-color 0.3s ease"
  });

  const labelStyle = {
    display: "block",
    fontSize: 12,
    fontWeight: 700,
    color: T.text,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  };

  const errTxt = (field) =>
    errors[field] ? (
      <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4, fontWeight: 600 }}>
        {errors[field]}
      </div>
    ) : null;

  if (successInfo) {
    return (
      <div style={{
        position: "fixed",
        inset: 0,
        background: "rgba(6, 4, 15, 0.75)",
        backdropFilter: "blur(8px)",
        zIndex: 3000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}>
        <div style={{
          background: "rgba(10, 8, 22, 0.98)",
          border: `1px solid ${T.border}`,
          borderRadius: 20,
          boxShadow: "0 20px 80px rgba(0,0,0,0.8)",
          width: "100%",
          maxWidth: 480,
          padding: 32,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 50, color: T.accentG, marginBottom: 16 }}>🎉</div>
          <h3 style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 900, color: "#fff", margin: "0 0 10px" }}>Demo Launched!</h3>
          <p style={{ fontSize: 13.5, color: T.muted, lineHeight: 1.6, margin: "0 0 24px" }}>
            Your 3-day temporary organization has been successfully initialized. Keep these login details to access your dashboard.
          </p>

          <div style={{
            background: T.bg3,
            border: `1px solid ${T.border}`,
            borderRadius: 12,
            padding: 18,
            textAlign: "left",
            marginBottom: 28,
            display: "flex",
            flexDirection: "column",
            gap: 10
          }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: T.accent, textTransform: "uppercase" }}>Login Portal Link</div>
              <div style={{ fontSize: 13, color: "#fff", fontWeight: 600 }}>Standard User Login</div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: T.accent, textTransform: "uppercase" }}>Admin Email</div>
              <div style={{ fontSize: 13, color: "#fff", fontWeight: 600, wordBreak: "break-all" }}>{successInfo.email}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: T.accent, textTransform: "uppercase" }}>Password</div>
              <div style={{ fontSize: 13, color: "#fff", fontWeight: 600 }}>{successInfo.password}</div>
            </div>
          </div>

          <Btn full onClick={() => {
            onClose();
            onSuccess();
          }}>
            Go to Login Page →
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(6, 4, 15, 0.75)",
      backdropFilter: "blur(8px)",
      zIndex: 3000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    }}>
      <div style={{
        background: "rgba(10, 8, 22, 0.98)",
        border: `1px solid ${T.border}`,
        borderRadius: 20,
        boxShadow: "0 20px 80px rgba(0,0,0,0.8)",
        width: "100%",
        maxWidth: 780,
        maxHeight: "90vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{
          padding: "20px 30px",
          borderBottom: `1px solid ${T.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>🚀</span>
            <div style={{ textAlign: "left" }}>
              <h3 style={{ fontFamily: "Syne", fontSize: 18, fontWeight: 900, color: "#fff", margin: 0 }}>Start Your 3-Day Free Demo</h3>
              <p style={{ fontSize: 12, color: T.muted, margin: "2px 0 0" }}>Experience complete administrative autonomy with Zenelait LMS</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,.05)",
              border: `1px solid ${T.border}`,
              color: T.muted,
              width: 32,
              height: 32,
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.color = "#fff"}
            onMouseLeave={e => e.currentTarget.style.color = T.muted}
          >
            ✕
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div style={{ padding: 30, overflowY: "auto", display: "flex", flexDirection: "column", gap: 24, textAlign: "left" }}>
          
          {/* Section 1: Org details */}
          <div>
            <h4 style={{ fontFamily: "Syne", fontSize: 14, fontWeight: 800, color: T.accent, margin: "0 0 16px", textTransform: "uppercase" }}>1. Organization Information</h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="field">
                <label style={labelStyle}>Org Name *</label>
                <input value={form.orgName} onChange={f("orgName")} placeholder="Zen Academy" style={inputStyle("orgName")} />
                {errTxt("orgName")}
              </div>
              <div className="field">
                <label style={labelStyle}>Org Email *</label>
                <input type="email" value={form.orgEmail} onChange={f("orgEmail")} placeholder="contact@zenacademy.com" style={inputStyle("orgEmail")} />
                {errTxt("orgEmail")}
              </div>
              <div className="field">
                <label style={labelStyle}>Phone Number</label>
                <input value={form.orgPhone} onChange={f("orgPhone")} placeholder="+91 98765 43210" style={inputStyle("orgPhone")} />
              </div>
              <div className="field">
                <label style={labelStyle}>Address</label>
                <input value={form.orgAddress} onChange={f("orgAddress")} placeholder="123 Education St" style={inputStyle("orgAddress")} />
              </div>
              <div className="field">
                <label style={labelStyle}>City</label>
                <input value={form.orgCity} onChange={f("orgCity")} placeholder="Chennai" style={inputStyle("orgCity")} />
              </div>
              <div className="field">
                <label style={labelStyle}>Country</label>
                <input value={form.orgCountry} onChange={f("orgCountry")} placeholder="India" style={inputStyle("orgCountry")} />
              </div>
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label style={labelStyle}>Description</label>
              <textarea rows={2} value={form.orgDescription} onChange={f("orgDescription")} placeholder="A brief description of your academy..." style={{ ...inputStyle("orgDescription"), resize: "vertical" }} />
            </div>
          </div>

          <hr style={{ border: "none", borderTop: `1px solid ${T.border}`, margin: 0 }} />

          {/* Section 2: Admin details */}
          <div>
            <h4 style={{ fontFamily: "Syne", fontSize: 14, fontWeight: 800, color: T.accent, margin: "0 0 16px", textTransform: "uppercase" }}>2. Super Admin Credentials</h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="field">
                <label style={labelStyle}>Admin Name *</label>
                <input value={form.adminName} onChange={f("adminName")} placeholder="John Doe" style={inputStyle("adminName")} />
                {errTxt("adminName")}
              </div>
              <div className="field">
                <label style={labelStyle}>Admin Email *</label>
                <input type="email" value={form.adminEmail} onChange={f("adminEmail")} placeholder="john@zenacademy.com" style={inputStyle("adminEmail")} />
                {errTxt("adminEmail")}
              </div>
              <div className="field">
                <label style={labelStyle}>Password *</label>
                <input type="password" value={form.adminPassword} onChange={f("adminPassword")} placeholder="•••••••• (Min 8 chars)" style={inputStyle("adminPassword")} />
                {errTxt("adminPassword")}
              </div>
              <div className="field">
                <label style={labelStyle}>Gender</label>
                <select value={form.adminGender} onChange={f("adminGender")} style={inputStyle("adminGender")}>
                  <option value="Male" style={{ background: T.bg3, color: T.text }}>Male</option>
                  <option value="Female" style={{ background: T.bg3, color: T.text }}>Female</option>
                  <option value="Other" style={{ background: T.bg3, color: T.text }}>Other</option>
                </select>
              </div>
              <div className="field">
                <label style={labelStyle}>Admin Phone</label>
                <input value={form.adminPhone} onChange={f("adminPhone")} placeholder="+91 99999 88888" style={inputStyle("adminPhone")} />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: "20px 30px",
          borderTop: `1px solid ${T.border}`,
          display: "flex",
          justifyContent: "flex-end",
          gap: 12
        }}>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: `1px solid ${T.border}`,
              color: T.text,
              padding: "10px 20px",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 700
            }}
          >
            Cancel
          </button>
          <Btn onClick={handleSubmit} disabled={loading} style={{ minWidth: 150 }}>
            {loading ? "Initializing Demo..." : "Launch Demo →"}
          </Btn>
        </div>
      </div>
    </div>
  );
};

export default PublicWebsite;
