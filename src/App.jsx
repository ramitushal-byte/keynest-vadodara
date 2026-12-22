
import React, { useState } from "react";
import { supabase } from "./lib/supabase.js";
import AuthModal from "./AuthModal.jsx";
import Dashboard from "./Dashboard.jsx";
import {
  Search, MapPin, ChevronDown, ArrowRight, Heart,
  Home, Building2, KeyRound, ShieldCheck, Menu, X,
  BedDouble, Maximize2, Phone, Instagram, CheckCircle2
} from "lucide-react";

const properties = [
  {
    id: 1, title: "Modern 3 BHK Apartment",
    location: "Gotri, Vadodara", price: "₹78 L",
    type: "Apartment", beds: "3 BHK", area: "1,450 sq.ft.",
    image: "photo-1600607687939-ce8a6c25118c",
    tag: "Featured"
  },
  {
    id: 2, title: "Premium Family Villa",
    location: "Bhayli, Vadodara", price: "₹1.25 Cr",
    type: "Villa", beds: "4 BHK", area: "2,200 sq.ft.",
    image: "photo-1600607687920-4e2a09cf159d",
    tag: "Premium"
  },
  {
    id: 3, title: "Residential Plot",
    location: "Sevasi, Vadodara", price: "₹42 L",
    type: "Plot", beds: "NA", area: "1,200 sq.ft.",
    image: "photo-1500382017468-9049fed747ef",
    tag: "New"
  }
];


const rentalProperties = [
  { id: 101, title: "Bright 2 BHK Apartment", location: "Gotri, Vadodara", price: "₹18,000 / month", type: "Apartment", beds: "2 BHK", area: "1,100 sq.ft.", image: "photo-1600607687939-ce8a6c25118c", tag: "For Rent" },
  { id: 102, title: "Spacious 3 BHK Home", location: "Bhayli, Vadodara", price: "₹25,000 / month", type: "Villa", beds: "3 BHK", area: "1,650 sq.ft.", image: "photo-1600607687920-4e2a09cf159d", tag: "For Rent" },
  { id: 103, title: "Ready-to-move 2 BHK", location: "Alkapuri, Vadodara", price: "₹22,000 / month", type: "Apartment", beds: "2 BHK", area: "1,050 sq.ft.", image: "photo-1600566753086-00f18fb6b3ea", tag: "For Rent" }
];

const projects = [
  {
    id: 1, name: "The Grand Residences",
    location: "Gotri, Vadodara",
    price: "₹65 L onwards",
    status: "New Launch",
    image: "photo-1600607687939-ce8a6c25118c"
  },
  {
    id: 2, name: "Urban Heights",
    location: "Gotri Road, Vadodara",
    price: "₹78 L onwards",
    status: "Under Construction",
    image: "photo-1600566753086-00f18fb6b3ea"
  },
  {
    id: 3, name: "Green Valley Villas",
    location: "Bhayli, Vadodara",
    price: "₹1.25 Cr onwards",
    status: "New Launch",
    image: "photo-1600607687920-4e2a09cf159d"
  }
];

const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

const areaPins = [
  { name: "Gotri", coords: [22.322, 73.151] },
  { name: "Bhayli", coords: [22.285, 73.135] },
  { name: "Sevasi", coords: [22.334, 73.126] },
  { name: "Alkapuri", coords: [22.310, 73.181] },
  { name: "Akota", coords: [22.293, 73.178] },
  { name: "Manjalpur", coords: [22.270, 73.194] },
  { name: "Karelibaug", coords: [22.325, 73.198] },
  { name: "Sama", coords: [22.342, 73.190] },
  { name: "Vasna", coords: [22.282, 73.160] },
  { name: "Waghodia Road", coords: [22.305, 73.225] }
];

function AreaMap({ purpose, listings }) {
  const mapRef = React.useRef(null);
  const mapInstance = React.useRef(null);
  const metricTitle = purpose === "Rent" ? "Average rent" : purpose === "New Projects" ? "New-project rate" : "Average sale rate";
  const metricUnit = purpose === "Rent" ? "/ month" : "/ sq.ft.";
  React.useEffect(() => {
    if (!mapRef.current || !window.L) return;
    if (mapInstance.current) mapInstance.current.remove();
    const map = window.L.map(mapRef.current, { scrollWheelZoom: false }).setView([22.307, 73.181], 12);
    mapInstance.current = map;
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    areaPins.forEach((area) => {
      const count = listings.filter((p) => p.location.toLowerCase().startsWith(area.name.toLowerCase())).length;
      const marker = window.L.circleMarker(area.coords, {
        radius: 9 + Math.min(count, 4) * 2,
        color: "#153e33",
        weight: 2,
        fillColor: "#c5a66b",
        fillOpacity: 0.9
      }).addTo(map);
      marker.bindPopup(`<strong>${area.name}</strong><br/>${count} demo listing(s)<br/>${metricTitle}: awaiting verified data`);
    });
    return () => { map.remove(); mapInstance.current = null; };
  }, [purpose, listings]);
  return (
    <div className="market-map-wrap">
      <div className="market-map-heading">
        <div>
          <div className="eyebrow"><span></span> VADODARA AREA MAP</div>
          <h3>Explore availability by locality</h3>
          <p>{metricTitle} <b>{metricUnit}</b> will appear when verified, current market data is available.</p>
        </div>
        <span className="map-live-label">DEMO INVENTORY · RATES NOT VERIFIED</span>
      </div>
      <div className="market-map" ref={mapRef} aria-label="Map of Vadodara localities" />
      <div className="map-footnote">Map pins show illustrative demo-listing counts only. No current average price is being claimed.</div>
    </div>
  );
}

export default function App() {
  const [purpose, setPurpose] = useState("Buy");
  const [category, setCategory] = useState("All Properties");
  const [location, setLocation] = useState("All Vadodara");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [saved, setSaved] = useState([]);
  const [notice, setNotice] = useState("");
  const [liveProperties, setLiveProperties] = useState(null);
  const [liveProjects, setLiveProjects] = useState(null);
  const [dataStatus, setDataStatus] = useState("demo");
  const [sessionUser, setSessionUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [enquiryTarget, setEnquiryTarget] = useState(null);
  const [enquiryBusy, setEnquiryBusy] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState("");

  React.useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { const user = data.session?.user || null; setSessionUser(user); if (user) setDashboardOpen(true); });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => setSessionUser(session?.user || null));
    return () => authListener.subscription.unsubscribe();
  }, []);

  React.useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    const loadApprovedInventory = async () => {
      setDataStatus("loading");
      const [propertyResult, projectResult] = await Promise.all([
        supabase.from("properties").select("*").eq("approval_status", "approved").eq("is_active", true),
        supabase.from("projects").select("*").eq("approval_status", "approved").eq("is_active", true)
      ]);
      if (cancelled) return;
      if (propertyResult.error || projectResult.error) {
        console.error("KeyNest inventory load failed", propertyResult.error || projectResult.error);
        setDataStatus("error");
        return;
      }
      const formatMoney = (value) => value == null ? "Price on request" :
        new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
      setLiveProperties((propertyResult.data || []).map((p) => ({
        id: p.id, title: p.title, location: `${p.locality}, ${p.city || "Vadodara"}`,
        price: p.purpose === "rent" ? `${formatMoney(p.price)} / ${p.rent_period || "month"}` : formatMoney(p.price),
        type: p.property_type, beds: p.bedrooms ? `${p.bedrooms} BHK` : "NA",
        area: p.area_sqft ? `${Number(p.area_sqft).toLocaleString("en-IN")} sq.ft.` : "Area on request",
        image: p.cover_image_url || "", tag: "Verified listing"
      })));
      setLiveProjects((projectResult.data || []).map((p) => ({
        id: p.id, name: p.name, location: `${p.locality}, ${p.city || "Vadodara"}`,
        price: p.starting_price == null ? "Price on request" : `${formatMoney(p.starting_price)} onwards`,
        status: p.project_status || "New Project", image: p.cover_image_url || ""
      })));
      setDataStatus("live");
    };
    loadApprovedInventory();
    return () => { cancelled = true; };
  }, []);

  const selectPurpose = (item) => {
    setPurpose(item);
    window.setTimeout(() => {
      document.getElementById(item === "New Projects" ? "projects" : "properties")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  };

  const activeListings = (liveProperties || (purpose === "Rent" ? rentalProperties : properties)).filter((p) =>
    purpose === "Rent" ? (liveProperties ? true : true) : true
  );
  const displayedProperties = liveProperties ? liveProperties.filter((p) =>
    purpose === "Rent" ? p.price.includes("/") : !p.price.includes("/")
  ) : activeListings;
  const displayedProjects = liveProjects || projects;
  const filtered = displayedProperties.filter((p) => {
    const matchesCategory = category === "All Properties" ||
      p.type === category;
    const matchesSearch =
      `${p.title} ${p.location} ${p.type}`
        .toLowerCase().includes(search.toLowerCase());
    const matchesLocation =
      location === "All Vadodara" ||
      p.location.toLowerCase().includes(location.toLowerCase());
    return matchesCategory && matchesSearch && matchesLocation;
  });

  const toggleSaved = (id) => {
    setSaved((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id]
    );
  };

  if (dashboardOpen && sessionUser) return <Dashboard user={sessionUser} onBack={() => setDashboardOpen(false)} onSignOut={async () => { await supabase.auth.signOut(); setSessionUser(null); setDashboardOpen(false); showNotice("You have logged out."); }} />;

  return (
    <div className="site">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Discover your next address in Vadodara</span>
          <span>Local knowledge. Better property choices.</span>
        </div>
      </div>

      <header className="header">
        <div className="container nav">
          <a className="brand" href="#home">
            <span className="brand-icon"><Home size={21} /></span>
            <span>key<span className="brand-light">nest</span>
              <small>YOUR PROPERTY. YOUR PLACE.</small>
            </span>
          </a>

          <button className="menu-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu">
            {mobileMenu ? <X /> : <Menu />}
          </button>

          <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
            <a href="#properties" onClick={() => { selectPurpose("Buy"); setMobileMenu(false); }}>Buy</a>
            <a href="#properties" onClick={() => {
              selectPurpose("Rent");
              setMobileMenu(false);
            }}>Rent</a>
            <a href="#projects" onClick={() => { selectPurpose("New Projects"); setMobileMenu(false); }}>New Projects</a>
            <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          </nav>

          <div className="nav-actions">
            <button className="login-btn" onClick={() => { if (sessionUser) setDashboardOpen(true); else setAuthOpen(true); }}>
              {sessionUser ? "My Dashboard" : "Log in"}
            </button>
            <button className="outline-btn" onClick={() => { if (sessionUser) setDashboardOpen(true); else setAuthOpen(true); }}>List Property</button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-bg"></div>
          <div className="container hero-content">
            <div className="eyebrow light-eyebrow">
              <span></span> THE SMARTER WAY TO FIND PROPERTY
            </div>
            <h1>Find a place<br />to <em>call yours.</em></h1>
            <p className="hero-desc">
              Explore homes, plots and new projects across Vadodara.
              Your next chapter starts here.
            </p>

            <div className="search-panel">
              <div className="search-tabs">
                {["Buy", "Rent", "New Projects"].map((item) => (
                  <button key={item}
                    className={purpose === item ? "active" : ""}
                    onClick={() => selectPurpose(item)}>
                    {item}
                  </button>
                ))}
              </div>
              <div className="search-fields">
                <label className="search-field location-field">
                  <span>LOCATION</span>
                  <div>
                    <MapPin size={18} />
                    <select value={location}
                      onChange={(e) => setLocation(e.target.value)}>
                      <option>All Vadodara</option>
                      <option>Gotri</option>
                      <option>Bhayli</option>
                      <option>Sevasi</option>
                      <option>Alkapuri</option>
                      <option>Akota</option>
                      <option>Manjalpur</option>
                      <option>Karelibaug</option>
                      <option>Vasna</option>
                      <option>Waghodia Road</option>
                    </select>
                  </div>
                </label>
                <label className="search-field category-field">
                  <span>PROPERTY TYPE</span>
                  <div>
                    <Building2 size={18} />
                    <select value={category}
                      onChange={(e) => setCategory(e.target.value)}>
                      <option>All Properties</option>
                      <option>Apartment</option>
                      <option>Villa</option>
                      <option>Plot</option>
                    </select>
                  </div>
                </label>
                <label className="search-field keyword-field">
                  <span>KEYWORD</span>
                  <div>
                    <Search size={18} />
                    <input value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Area, project or property..." />
                  </div>
                </label>
                <button className="search-button"
                  onClick={() => {
                    document.getElementById(
                      purpose === "New Projects" ? "projects" : "properties"
                    )?.scrollIntoView({ behavior: "smooth" });
                  }}>
                  <Search size={19} /> Search
                </button>
              </div>
            </div>

            <div className="hero-note">
              <ShieldCheck size={16} /> Explore property opportunities across Vadodara
            </div>
          </div>
          <div className="hero-bottom-label">VADODARA · GUJARAT · INDIA</div>
        </section>

        <section className="trust-strip">
          <div className="container trust-grid">
            <div><Building2 /><span><strong>Homes & Plots</strong><small>Multiple property types</small></span></div>
            <div><ShieldCheck /><span><strong>Approval Process</strong><small>Admin-reviewed listings</small></span></div>
            <div><KeyRound /><span><strong>Local Discovery</strong><small>Vadodara-focused search</small></span></div>
            <div><Heart /><span><strong>Your Shortlist</strong><small>Save favourite properties</small></span></div>
          </div>
        </section>

        {purpose !== "New Projects" && <section className="section properties-section" id="properties">
          <div className="container">
            <div className="section-heading">
              <div>
                <div className="eyebrow"><span></span> {purpose === "Rent" ? "HOMES FOR RENT" : "PROPERTY FOR SALE"}</div>
                <h2>{purpose === "Rent" ? <>Find your next<br /><em>place to rent.</em></> : <>Spaces worth<br /><em>coming home to.</em></>}</h2>
              </div>
              <p>From your first apartment to your next investment,
                explore possibilities around the city.</p>
            </div>

            <div className="filter-row">
              {["All Properties", "Apartment", "Villa", "Plot"].map((item) =>
                <button key={item}
                  className={category === item ? "filter active-filter" : "filter"}
                  onClick={() => setCategory(item)}>
                  {item === "All Properties" ? "All" : item}
                </button>
              )}
              <span className="result-count">{filtered.length} {dataStatus === "live" ? "approved listings" : "demo listings"}</span>
            </div>

            <AreaMap purpose={purpose} listings={filtered} />

            <div className="property-grid">
              {filtered.length ? filtered.map((p) => (
                <article className="property-card" key={p.id}>
                  <div className="property-image">
                    <img src={photo(p.image)} alt={p.title} />
                    <span className="image-tag">{p.tag}</span>
                    <button className="save-btn"
                      onClick={() => toggleSaved(p.id)}
                      aria-label="Save property">
                      <Heart size={18}
                        fill={saved.includes(p.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div className="property-info">
                    <div className="property-type">{p.type}</div>
                    <h3>{p.title}</h3>
                    <div className="property-location">
                      <MapPin size={15} /> {p.location}
                    </div>
                    <div className="property-meta">
                      <span><BedDouble size={16} /> {p.beds}</span>
                      <span><Maximize2 size={15} /> {p.area}</span>
                    </div>
                    <div className="property-bottom">
                      <strong>{p.price}</strong>
                      <button onClick={() => {
                        if (liveProperties) { setEnquiryTarget(p); setEnquiryMessage(""); }
                        else showNotice("Enquiries will be available on verified live listings.");
                      }}>
                        Enquire now <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              )) : <div className="empty-state">No matching demo properties. Try another filter.</div>}
            </div>
            <p className="demo-disclaimer">
              {dataStatus === "live" ? "Only admin-approved active listings are shown. Availability and prices should be reconfirmed with the listing provider." : "Illustrative demo listings only. These are not verified or available properties."}
            </p>
          </div>
        </section>}

        {purpose === "New Projects" && <section className="projects-section active-projects" id="projects">
          <div className="container">
            <div className="section-heading project-heading">
              <div>
                <div className="eyebrow light-eyebrow"><span></span> THE NEXT CHAPTER</div>
                <h2>Discover new<br /><em>developments.</em></h2>
              </div>
              <p>Explore upcoming communities, new launches and
                residential developments around Vadodara.</p>
            </div>

            <AreaMap purpose={purpose} listings={displayedProjects} />
            <div className="project-grid">
              {displayedProjects.map((p) => (
                <article className="project-card" key={p.id}>
                  <div className="project-image">
                    <img src={photo(p.image)} alt={p.name} />
                    <span>{p.status}</span>
                  </div>
                  <div className="project-info">
                    <div className="project-location">
                      <MapPin size={15} /> {p.location}
                    </div>
                    <h3>{p.name}</h3>
                    <div className="project-bottom">
                      <strong>{p.price}</strong>
                      <button onClick={() => showNotice("Project details and enquiries coming soon.")}>
                        Explore <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="demo-disclaimer light-disclaimer">
              {dataStatus === "live" ? "Only admin-approved active projects are shown. Project details and prices should be reconfirmed with the developer." : "Illustrative project names and prices only. No project is represented as a real or verified development."}
            </p>
          </div>
        </section>}

        <section className="section categories-section">
          <div className="container">
            <div className="eyebrow"><span></span> FIND YOUR PROPERTY</div>
            <h2>Whatever you're looking for.</h2>
            <div className="category-grid">
              {[
                ["Apartments", "Flats and apartments", Building2],
                ["Independent Homes", "Villas and bungalows", Home],
                ["Residential Plots", "Land and plots", Maximize2],
                ["Commercial", "Shops and offices", KeyRound]
              ].map(([name, desc, Icon]) => (
                <button className="category-card" key={name}
                  onClick={() => {
                    setCategory(name === "Apartments" ? "Apartment" :
                      name === "Independent Homes" ? "Villa" :
                      name === "Residential Plots" ? "Plot" : "All Properties");
                    document.getElementById("properties")?.scrollIntoView({ behavior: "smooth" });
                  }}>
                  <Icon size={25} />
                  <strong>{name}</strong>
                  <small>{desc}</small>
                  <ArrowRight size={17} className="category-arrow" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="container about-grid">
            <div className="about-art">
              <div className="about-image"></div>
              <div className="about-stamp">A BETTER<br />WAY HOME.</div>
            </div>
            <div className="about-copy">
              <div className="eyebrow"><span></span> ABOUT KEYNEST</div>
              <h2>Property discovery,<br /><em>made more human.</em></h2>
              <p>KeyNest is being built to make discovering property in
                Vadodara simpler. A focused place for buyers, owners,
                brokers and developers to connect.</p>
              <ul>
                <li><CheckCircle2 /> Discover residential and commercial options</li>
                <li><CheckCircle2 /> Connect through property enquiries</li>
                <li><CheckCircle2 /> Explore new projects in one place</li>
              </ul>
              <button className="dark-cta"
                onClick={() => showNotice("More about KeyNest coming soon.")}>
                Discover KeyNest <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>

        <section className="owner-cta">
          <div className="container owner-cta-inner">
            <div>
              <div className="eyebrow light-eyebrow"><span></span> JOIN KEYNEST</div>
              <h2>Have a property<br />to <em>share?</em></h2>
              <p>Owners, brokers and developers — bring your property
                opportunities to KeyNest.</p>
            </div>
            <button onClick={() => setAuthOpen(true)}>
              List your property <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <a className="brand footer-logo" href="#home">
              <span className="brand-icon"><Home size={21} /></span>
              <span>key<span className="brand-light">nest</span>
                <small>YOUR PROPERTY. YOUR PLACE.</small>
              </span>
            </a>
            <p>A fresh perspective on finding property<br />in Vadodara, Gujarat.</p>
          </div>
          <div><strong>Explore</strong><a href="#properties">Buy Property</a><a href="#properties">Rent Property</a><a href="#projects">New Projects</a></div>
          <div><strong>KeyNest</strong><a href="#about">About Us</a><a href="#about">Contact</a><a href="#home">Home</a></div>
          <div><strong>Connect</strong><a href="#home"><Instagram size={15} /> Instagram</a><a href="#home"><Phone size={15} /> Contact us</a></div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 KeyNest. All rights reserved.</span>
          <span>Made for Vadodara.</span>
        </div>
      </footer>


      {enquiryTarget && <div className="auth-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEnquiryTarget(null)}>
        <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
          <button className="auth-close" onClick={() => setEnquiryTarget(null)} aria-label="Close">×</button>
          <div className="eyebrow"><span/> KEYNEST PROPERTY ENQUIRY</div>
          <h2 id="enquiry-title">Interested in this property?</h2>
          <p className="auth-intro">{enquiryTarget.title} · {enquiryTarget.location}</p>
          <form className="auth-form" onSubmit={async (event) => {
            event.preventDefault(); setEnquiryBusy(true); setEnquiryMessage("");
            const formElement = event.currentTarget;
            const fd = new FormData(formElement);
            const { error } = await supabase.from("enquiries").insert({
              property_id: enquiryTarget.id,
              buyer_name: String(fd.get("buyer_name")).trim(),
              buyer_phone: String(fd.get("buyer_phone")).trim(),
              buyer_email: String(fd.get("buyer_email") || "").trim() || null,
              message: String(fd.get("message") || "").trim() || null,
              enquiry_type: String(fd.get("enquiry_type") || "general")
            });
            if (error) setEnquiryMessage(error.message);
            else { setEnquiryMessage("Your enquiry has been sent to the property owner/broker."); formElement.reset(); }
            setEnquiryBusy(false);
          }}>
            <label>Your name<input name="buyer_name" required maxLength="120" placeholder="Full name"/></label>
            <label>Mobile number<input name="buyer_phone" required type="tel" maxLength="20" placeholder="Your contact number"/></label>
            <label>Email (optional)<input name="buyer_email" type="email" placeholder="you@example.com"/></label>
            <label>Enquiry type<select name="enquiry_type"><option value="general">General enquiry</option><option value="callback">Request a callback</option><option value="site_visit">Schedule a site visit</option></select></label>
            <label>Message<textarea name="message" rows="3" placeholder="Tell us what you would like to know"/></label>
            <button className="auth-submit" disabled={enquiryBusy}>{enquiryBusy?"Sending…":"Send enquiry"}</button>
          </form>
          {enquiryMessage && <p className="auth-message" role="status">{enquiryMessage}</p>}
          <p className="auth-footnote">Your contact details will be shared with the owner/broker responsible for this listing.</p>
        </section>
      </div>}
      {notice && <div className="toast">{notice}</div>}\n      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onSuccess={(user) => { setSessionUser(user); setDashboardOpen(true); showNotice("You are now logged in."); }} />}
      {dashboardOpen && sessionUser && <Dashboard user={sessionUser} onBack={() => setDashboardOpen(false)} onSignOut={async () => { await supabase.auth.signOut(); setSessionUser(null); setDashboardOpen(false); showNotice("You have logged out."); }} />}
    </div>
  );
}
