import Link from "next/link";

const services = [
  ["Business Development & Strategic Partnerships","/services/business-development-strategic-partnerships"],
  ["Digital Marketing & Branding","/services/digital-marketing-branding"],
  ["Audiovisual Production","/services/audiovisual-production"],
  ["Corporate Events & Networking","/services/corporate-events-networking"],
  ["Entrepreneurship & Innovation","/services/entrepreneurship-innovation"],
  ["Business Consulting","/services/business-consulting"],
];

export default function SiteFooter() {
  return <footer className="site-footer"><div className="container footer-grid">
    <div><Link href="/"><img className="footer-logo" src="/images/diamond-black-horizontal.jpg" alt="Diamond Black Corporation" /></Link><p>Connecting entrepreneurs, businesses, professionals and organizations through technology, media and business services.</p><strong className="footer-tagline">BUILD. INNOVATE. EXPAND.</strong></div>
    <div><h2>Explore</h2><Link href="/about">About Us</Link><Link href="/services">Our Services</Link><Link href="/business-opportunities">Business Opportunities</Link><Link href="/events">Events</Link><Link href="/news">News & Insights</Link><Link href="/newsletter">Subscribe to Newsletter</Link><Link href="/contact">Contact Us</Link></div>
    <div><h2>Services</h2>{services.map(([name,href])=><Link key={href} href={href}>{name}</Link>)}</div>
    <div><h2>Contact</h2><p>29F High Street South Corporate Plaza Tower 2, Taguig City, Philippines, 1700</p><a href="tel:+6369692116424">+63 6969 211 6424</a><a href="mailto:diamondb_corp@diamondblack-ph.com">diamondb_corp@diamondblack-ph.com</a><a href="mailto:contact@diamondblack-ph.com">contact@diamondblack-ph.com</a><a href="https://www.facebook.com/profile.php?id=61594570287188" target="_blank" rel="noreferrer">Facebook</a><a href="https://www.youtube.com/@DiamondBlack_2026" target="_blank" rel="noreferrer">YouTube</a></div>
  </div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Diamond Black Corporation. All rights reserved.</span><span>BUILD. INNOVATE. EXPAND.</span></div></footer>;
}
