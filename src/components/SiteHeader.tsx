import Link from "next/link";

const links = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Our Services", "/services"],
  ["Business Opportunities", "/business-opportunities"],
  ["Events", "/events"],
  ["News & Insights", "/news"],
];

export default function SiteHeader() {
  return <header className="site-header"><div className="container header-inner">
    <Link className="brand" href="/" aria-label="Diamond Black Corporation home"><img className="brand-logo" src="/images/diamond-black-horizontal.jpg" alt="Diamond Black Corporation" /></Link>
    <details className="mobile-nav"><summary aria-label="Open navigation menu">Menu</summary><nav className="nav" aria-label="Main navigation">{links.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}<Link className="nav-contact" href="/newsletter">Subscribe</Link><Link className="nav-contact" href="/contact">Contact Us</Link></nav></details>
    <nav className="nav desktop-nav" aria-label="Main navigation">{links.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}<Link className="nav-contact" href="/newsletter">Subscribe</Link><Link className="nav-contact" href="/contact">Contact Us</Link></nav>
  </div></header>;
}
