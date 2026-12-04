import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Nav, Footer, VerifiedTick } from "@/components/ui";
import { JsonLd, orgJsonLd, websiteJsonLd, serviceJsonLd, faqJsonLd, CITIES, citySlug } from "@/lib/seo";
import { STORIES, type Testimonial } from "@/lib/stories";
import LiveDemo from "@/components/LiveDemo";
import StatBand from "@/components/StatBand";
import ScrollReveal from "@/components/ScrollReveal";

const FAQS = [
  { q: "Is PawsPair available in my city?", a: "Yes — PawsPair connects pet parents across Bengaluru, Mumbai, Delhi, Pune, Hyderabad, Chennai and more, with new cities added regularly." },
  { q: "How do I find a companion for my dog or cat?", a: "Create a profile, set your intent to ‘family planning’, and PawScore matching shows health-checked, compatible pets near you. All family planning follows AWBI guidelines and the Prevention of Cruelty to Animals Act, 1960." },
  { q: "Is PawsPair safe?", a: "Every member submits a government-ID reference and a verified email address at signup, and we store only a masked reference — never a full ID number. Full third-party ID verification is being rolled out during our beta, so treat the blue tick as ‘ID submitted’, not ‘ID confirmed’, and always follow our Safety Centre guidance when meeting someone. Conversations are encrypted, you can report or block anyone, and PawsPair is compliant with the Digital Personal Data Protection (DPDP) Act, 2023." },
  { q: "Is PawsPair free to use?", a: "Yes — the Sniff plan is free forever and includes a pet profile, daily matches and encrypted chat. Paid plans (Fetch and Pedigree) add unlimited matches and family-planning tools." },
  { q: "Can I find playdates and friends, not just family planning?", a: "Absolutely. Most members use PawsPair for safe playdates and lifelong friendships for their dogs and cats — choose your intent when you sign up." },
];

export default async function Home() {
  const user = await getCurrentUser();

  // Testimonials: real approved member submissions lead; curated ones fill the gap
  // so the marquee always looks full. As real stories grow, they take over.
  const approved = await prisma.storySubmission.findMany({
    where: { status: "APPROVED" },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 8,
  });
  const realTestimonials: Testimonial[] = approved.map((s) => ({
    name: s.name, pet: s.petName, city: s.city || "", avatar: "", rating: s.rating,
    quote: s.story.length > 150 ? s.story.slice(0, 150).trim() + "…" : s.story,
  }));
  // Only genuine, member-submitted and admin-approved stories appear here.
  // Curated filler quotes were removed deliberately: presenting invented
  // testimonials as member feedback is a misleading commercial claim under the
  // Consumer Protection Act, 2019 and the ASCI code. If there are none yet,
  // the whole section is hidden rather than padded.
  const testimonials = realTestimonials;

  return (
    <>
      <JsonLd data={[orgJsonLd, websiteJsonLd, serviceJsonLd, faqJsonLd(FAQS)]} />
      <ScrollReveal />
      <Nav user={user} />

      <section className="section hero-section">
        <span className="hero-blob b1" aria-hidden />
        <span className="hero-blob b2" aria-hidden />
        <span className="hero-blob b3" aria-hidden />
        <div className="container" style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 40, alignItems: "center" }}>
          <div className="hero-anim">
            <span className="eyebrow">★ Invite-only beta · DPDP-compliant</span>
            <h1 className="h-hero" style={{ marginBottom: 16 }}>
              Every pet deserves a <span className="text-grad">best friend</span>
            </h1>
            <p className="lead" style={{ marginBottom: 26, maxWidth: 560 }}>
              PawsPair is India&apos;s members-only pet matchmaking club — for safe playdates, lifelong friendships and
              responsible family planning. Make a little profile for your dog or cat and find their person, their
              playmate, or their whole pack nearby. Because love has paws, and care has a heartbeat. 🐾
            </p>
            <div className="row">
              <Link href="/signup" className="btn btn-primary btn-lg">Create your profile</Link>
              <Link href="/login" className="btn btn-ghost btn-lg">Log in</Link>
            </div>
            <div className="row" style={{ marginTop: 24, gap: 18 }}>
              <span className="badge-verified"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg> ID collected at signup</span>
              <span className="badge-verified"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg> Encrypted &amp; secure</span>
              <span className="badge-verified"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg> DPDP Act 2023</span>
            </div>
          </div>
          <div className="card hero-card">
            <h2 style={{ marginBottom: 14, fontSize: "1.3rem" }}>How PawsPair works</h2>
            {[
              ["1", "Create your profile", "Owner + pet details, location and a government-ID reference (kept masked)."],
              ["2", "Confirm your email", "Enter the 6-digit code we send you. Full ID checks switch on before public launch."],
              ["3", "Discover & filter", "Browse pets near you on the map, filtered to your needs."],
              ["4", "Connect safely", "Encrypted, consent-first introductions with full data control."],
            ].map(([n, t, d]) => (
              <div key={n} style={{ display: "flex", gap: 14, padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                <span className="tick" style={{ width: 30, height: 30, fontFamily: "var(--font-d)", fontWeight: 900, color: "#fff", fontSize: 14 }}>{n}</span>
                <div>
                  <b style={{ fontFamily: "var(--font-d)", color: "var(--fg)" }}>{t}</b>
                  <div className="muted" style={{ fontSize: ".9rem" }}>{d}</div>
                </div>
              </div>
            ))}
            <Link href="/signup" className="btn btn-primary btn-block" style={{ marginTop: 16 }}>
              Get started — it&apos;s free <VerifiedTick />
            </Link>
          </div>
        </div>
      </section>

      {/* See it in action — live product demo (shows, doesn't just tell) */}
      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="container">
          <div className="card demo-wrap" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, alignItems: "center", padding: 34 }}>
            <div>
              <span className="eyebrow">See it in action ✨</span>
              <h2 className="h-sec" style={{ marginTop: 6 }}>Swipe. Match. Meet.</h2>
              <p className="lead" style={{ margin: "10px 0 18px", maxWidth: 460 }}>
                Browse pets near you, swipe right on the ones you love, and when it&apos;s mutual you unlock a private,
                encrypted chat. Finding your pet&apos;s next best friend feels less like paperwork — and more like play.
              </p>
              <div className="row">
                <Link href="/signup" className="btn btn-primary btn-lg">Try it free</Link>
                <Link href="/stories" className="btn btn-ghost btn-lg">See happy matches</Link>
              </div>
            </div>
            <LiveDemo />
          </div>
        </div>
      </section>

      {/* By the numbers — animated stats band */}
      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="container">
          <StatBand />
        </div>
      </section>

      {/* Member photo strip — social proof + Gen-Z visual */}
      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="container">
          <div className="spread" style={{ marginBottom: 14 }}>
            <h2 className="h-sec" style={{ fontSize: "1.5rem" }}>Built for pet parents across India 🐾</h2>
            <span className="chip honey">Now in open beta</span>
          </div>
          <div className="memberstrip">
            {["dog-simba", "cat-luna", "dog-rocky", "cat-misha", "dog-leo", "cat-nova"].map((p) => (
              <div className="m" key={p}><img src={`/pets/${p}.jpg`} alt="Illustrative pet profile photo" loading="lazy" /></div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: ".82rem", marginTop: 10 }}>
            Profile images shown are illustrative examples, not real members.
          </p>
        </div>
      </section>

      {/* Happy Tails — heart-warming stories */}
      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="container">
          <div className="center" style={{ marginBottom: 26 }}>
            <span className="eyebrow">Happy Tails 🐾</span>
            <h2 className="h-sec">Little stories, big hearts</h2>
            <p className="lead" style={{ maxWidth: 600, margin: "8px auto 0" }}>
              The kind of friendships PawsPair is built to create — illustrative stories, written by us,
              showing how a match is meant to work.
            </p>
            <p className="muted" style={{ fontSize: ".82rem", marginTop: 8 }}>
              Illustrative examples, not real member accounts.
            </p>
          </div>
          <div className="grid g3 grid-stagger">
            {STORIES.slice(0, 3).map((s) => (
              <Link key={s.slug} href={`/stories#${s.slug}`} className="storycard">
                <div className="storycard__img">
                  <img src={s.image} alt={s.pets} loading="lazy" />
                  <span className="storycard__tag">{s.emoji} {s.tag}</span>
                </div>
                <div className="storycard__body">
                  <h3>{s.headline}</h3>
                  <p className="muted">&ldquo;{s.quote}&rdquo;</p>
                  <span className="storycard__meta">{s.pets} · {s.city}</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="center" style={{ marginTop: 22 }}>
            <Link href="/stories" className="btn btn-ghost btn-lg">Read all Happy Tails →</Link>
          </div>
        </div>
      </section>

      {/* Testimonials — real approved member submissions only; hidden until there are some */}
      {testimonials.length > 0 && (
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="center" style={{ marginBottom: 22 }}>
            <span className="eyebrow">Loved by pawrents 💬</span>
            <h2 className="h-sec">What our members say</h2>
          </div>
        </div>
        <div className="tmarquee" aria-label="Member testimonials">
          <div className="tmarquee__track">
            {[...testimonials, ...testimonials].map((t, i) => (
              <figure className="tcard" key={i} aria-hidden={i >= testimonials.length}>
                <div className="tcard__stars">{"★★★★★".slice(0, t.rating)}</div>
                <blockquote className="tcard__quote">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="tcard__who">
                  {t.avatar
                    ? <img src={t.avatar} alt="" loading="lazy" />
                    : <span className="tcard__avatar" aria-hidden>🐾</span>}
                  <div><b>{t.name}</b><span className="muted">{t.pet}{t.city ? ` · ${t.city}` : ""}</span></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Newsletter CTA */}
      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="container">
          <div className="card" style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", justifyContent: "space-between", background: "linear-gradient(135deg,#F3E8FF,#FCE7F3)" }}>
            <div>
              <h2 className="h-sec" style={{ fontSize: "1.4rem", marginBottom: 4 }}>Pet love, in your inbox 💌</h2>
              <p className="muted" style={{ fontSize: ".95rem" }}>Care tips, heart-warming stories &amp; weekly motivation for you and your companion.</p>
            </div>
            <a href="#" data-subscribe className="btn btn-primary btn-lg" style={{ whiteSpace: "nowrap" }}>Join the family</a>
          </div>
        </div>
      </section>

      {/* SEO content — keyword-rich, India-targeted */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ maxWidth: 880 }}>
          <h2 className="h-sec" style={{ marginBottom: 12 }}>The trusted pet matchmaking &amp; companion community in India</h2>
          <p className="muted" style={{ marginBottom: 12 }}>
            Whether you&apos;re looking for a <strong>dog playdate</strong>, a feline friend, or a responsible, health-checked
            <strong> compatible companion match</strong>, PawsPair brings pet parents together safely. Set your pet&apos;s temperament,
            energy and intent, and our PawScore™ matching surfaces compatible dogs and cats nearby — sorted by best match or distance.
          </p>
          <p className="muted" style={{ marginBottom: 12 }}>
            Every member signs up with a government-ID reference and a verified email, and our Safety Centre shows you how to meet safely. Ethical
            family-planning (litter) listings follow <strong>AWBI guidelines</strong> and the PCA Act, 1960, and your data is protected under the
            <strong> DPDP Act, 2023</strong>. Live in {CITIES.slice(0, 6).join(", ")} and beyond.
          </p>
          <div className="row" style={{ gap: 8, marginTop: 8 }}>
            {CITIES.map((c) => <Link key={c} href={`/cities/${citySlug(c)}`} className="chip acc">{c}</Link>)}
          </div>
        </div>
      </section>

      {/* FAQ — visible + matches FAQPage schema */}
      <section className="section" style={{ paddingTop: 0 }} data-reveal>
        <div className="container" style={{ maxWidth: 760 }}>
          <h2 className="h-sec" style={{ marginBottom: 18 }}>Frequently asked questions</h2>
          <div className="grid-stagger" style={{ display: "grid", gap: 12 }}>
            {FAQS.map((f) => (
              <div key={f.q} className="card">
                <h3 style={{ fontSize: "1.05rem", marginBottom: 6 }}>{f.q}</h3>
                <p className="muted" style={{ fontSize: ".95rem" }}>{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
