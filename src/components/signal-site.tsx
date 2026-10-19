import { Link } from "@tanstack/react-router";
import { ArrowRight, Instagram, Linkedin, Mail, Menu, Music2, X } from "lucide-react";
import { useState } from "react";

import logo from "@/assets/signal/logo.png";
import digitalNetwork from "@/assets/signal/digital-network.jpg";
import { useConnectModal } from "./connect-modal";

export function Brand() {
  return (
    <Link to="/" className="brand brand-light" aria-label="Signal Connect Africa home">
      <img src={logo} alt="" />
      <span>
        SIGNAL CONNECT
        <br />
        AFRICA LTD
      </span>
    </Link>
  );
}

export function SiteHeader({ home = false }: { home?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { openModal } = useConnectModal();
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header${home ? "" : " site-header-page"}`}>
      <Brand />
      <nav className={menuOpen ? "nav-open" : ""} aria-label="Primary navigation">
        <Link to="/" activeOptions={{ exact: true }} onClick={closeMenu}>
          Home
        </Link>
        <Link to="/about" onClick={closeMenu}>
          About
        </Link>
        <a
          href="https://scaacademy.study/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={closeMenu}
        >
          Academy
        </a>
        <Link to="/faqs" onClick={closeMenu}>
          FAQs
        </Link>
        <Link to="/donate" onClick={closeMenu}>
          Donate
        </Link>
        <Link to="/contact" onClick={closeMenu}>
          Contact
        </Link>
        <button
          type="button"
          className="nav-cta"
          onClick={() => {
            closeMenu();
            openModal();
          }}
        >
          Connect <ArrowRight size={16} />
        </button>
      </nav>
      <button
        className="menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <img src={digitalNetwork} alt="Abstract connected digital network" />
      <div className="footer-inner">
        <Brand />
        <p>
          Connecting Africa’s potential
          <br />
          with opportunity.
        </p>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <a href="https://scaacademy.study/" target="_blank" rel="noopener noreferrer">
            Academy
          </a>
          <Link to="/faqs">FAQs</Link>
          <Link to="/donate">Donate</Link>
          <Link to="/contact">Contact</Link>
          <a href="mailto:signalconnectafricaofficial@gmail.com">Email us</a>
        </nav>
        <div className="footer-socials" aria-label="Social media">
          <a href="https://www.linkedin.com/company/signal-connect-africa/" aria-label="LinkedIn">
            <Linkedin />
          </a>
          <a
            href="https://www.instagram.com/signalconnect_africa?igsh=Mzhtamtpamdrbmhp"
            aria-label="Instagram"
          >
            <Instagram />
          </a>
          <a
            href="https://www.tiktok.com/@signalconnectafrica?_t=ZM-8wMIab3Cwo3&_r=1"
            aria-label="TikTok"
          >
            <Music2 />
          </a>
          <a href="mailto:signalconnectafricaofficial@gmail.com" aria-label="Email">
            <Mail />
          </a>
        </div>
        <small>
          <Link
            to="/admin"
            className="admin-stealth-link"
            aria-label="Staff and administrator sign-in portal"
          >
            © 2026 Signal Connect Africa. All rights reserved.
          </Link>
        </small>
      </div>
    </footer>
  );
}
