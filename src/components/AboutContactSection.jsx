import React, { useMemo, useState } from 'react';

const ENQUIRY_TYPES = [
  {
    id: 'web',
    label: 'Website development',
    hint: 'Interactive websites, 3D experiences & responsive builds (custom scope)',
  },
  {
    id: 'design',
    label: 'Graphic design',
    hint: 'Brand identities, social creatives, thumbnails & editorial layouts',
  },
  {
    id: 'video',
    label: 'Video editing',
    hint: 'Short-form reels, pacing, sound-led motion & product cuts',
  },
  {
    id: 'collab',
    label: 'General collaboration',
    hint: 'Multidisciplinary direction across web, design & motion',
  },
];

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val);

export default function AboutContactSection({ name, studio, email, pricing }) {
  const [enquiryType, setEnquiryType] = useState('web');
  const [quantities, setQuantities] = useState(() => pricing.map(() => 0));
  const [clientName, setClientName] = useState('');
  const [brief, setBrief] = useState('');
  const [copied, setCopied] = useState(false);

  const lowEstimate = pricing.reduce((sum, tier, idx) => sum + tier.min * (quantities[idx] || 0), 0);
  const highEstimate = pricing.reduce((sum, tier, idx) => sum + tier.max * (quantities[idx] || 0), 0);

  const selectedTopic = ENQUIRY_TYPES.find((t) => t.id === enquiryType) || ENQUIRY_TYPES[0];

  const composedMessage = useMemo(() => {
    const scopeLines = pricing
      .map((tier, idx) =>
        quantities[idx] ? `- ${tier.title}: ${quantities[idx]} ${tier.unit}(s)` : null
      )
      .filter(Boolean);

    const lines = [
      `Hi Rinkal,`,
      ``,
      `Enquiry focus: ${selectedTopic.label}`,
      clientName.trim() ? `Name / Brand: ${clientName.trim()}` : null,
      scopeLines.length ? `Deliverables:\n${scopeLines.join('\n')}` : null,
      highEstimate > 0
        ? `Estimated range: INR ${formatINR(lowEstimate)}–${formatINR(highEstimate)}`
        : enquiryType === 'web'
          ? `Scope: Custom website development quote`
          : null,
      ``,
      brief.trim() || 'Looking forward to discussing timeline and creative direction.',
    ].filter((l) => l !== null);

    return lines.join('\n');
  }, [pricing, quantities, selectedTopic.label, clientName, highEstimate, lowEstimate, enquiryType, brief]);

  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(
    `${studio} Enquiry — ${selectedTopic.label}`
  )}&body=${encodeURIComponent(composedMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      window.prompt('Copy your project enquiry:', composedMessage);
    }
  };

  return (
    <>
      {/* 04 / Studio Philosophy & Transparent Rates */}
      <section id="about" className="about-section" aria-labelledby="about-title">
        <div className="section-shell">
          <div className="section-index-bar" data-reveal="rule">
            <span>04 / THE PRACTICE</span>
            <span>ENGINEERING · DESIGN · MOTION</span>
          </div>

          <div className="about-editorial-grid">
            <div className="about-statement">
              <h2 id="about-title" className="section-display" data-reveal="heading">
                One studio.
                <br />
                <em>Three disciplines.</em>
              </h2>
              <p className="about-lead" data-reveal="meta">
                I’m Rinkal Zala — an independent designer, video editor, and frontend developer
                building work under RiiDesign.
              </p>
            </div>

            <div className="about-pillars" data-reveal="meta">
              <p className="about-body">
                Most projects break down when identity, motion, and web engineering happen in
                separate silos. I build across all three so brand visuals carry straight into
                rhythmic edits and interactive digital spaces without losing intent.
              </p>
              <div className="discipline-triad">
                <div>
                  <span>01</span>
                  <strong>Web Engineering</strong>
                  <small>Interactive interfaces, 3D web experiences & responsive builds</small>
                </div>
                <div>
                  <span>02</span>
                  <strong>Motion & Reels</strong>
                  <small>Short-form storytelling, kinetic pacing & sound-led cuts</small>
                </div>
                <div>
                  <span>03</span>
                  <strong>Visual Design</strong>
                  <small>Identities, campaign posters, thumbnails & editorial layouts</small>
                </div>
              </div>
            </div>
          </div>

          {/* Transparent Rate Estimator */}
          <div className="scope-estimator" id="rates">
            <div className="scope-head">
              <span className="mono-meta">TRANSPARENT STUDIO RATES</span>
              <p>
                Add deliverables below to sketch an indicative range, or select Website
                Development for a custom scope quote.
              </p>
            </div>

            <div className="rate-rows">
              {pricing.map((tier, idx) => (
                <article className="rate-row" key={tier.id}>
                  <div className="rate-info">
                    <span className="mono-meta">
                      {String(idx + 1).padStart(2, '0')} / PER {tier.unit.toUpperCase()}
                    </span>
                    <h3>{tier.title}</h3>
                    <p>{tier.description}</p>
                  </div>

                  <div className="rate-figure">
                    <strong>
                      ₹{formatINR(tier.min)}–{formatINR(tier.max)}
                    </strong>
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label={`Decrease ${tier.title}`}
                        disabled={!quantities[idx]}
                        onClick={() =>
                          setQuantities((prev) =>
                            prev.map((v, j) => (j === idx ? Math.max(0, v - 1) : v))
                          )
                        }
                      >
                        −
                      </button>
                      <span aria-live="polite">{quantities[idx]}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${tier.title}`}
                        onClick={() =>
                          setQuantities((prev) =>
                            prev.map((v, j) => (j === idx ? Math.min(99, v + 1) : v))
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 / Closing Contact Section */}
      <section id="contact" className="contact-section" aria-labelledby="contact-title">
        <div className="section-shell">
          <div className="section-index-bar" data-reveal="rule">
            <span>05 / START A CONVERSATION</span>
            <span>DIRECT STUDIO ENQUIRY</span>
          </div>

          <div className="contact-grid">
            <div className="contact-lead-col">
              <h2 id="contact-title" className="contact-headline" data-reveal="heading">
                Have something in mind?
                <br />
                <em>Let’s make it impossible to ignore.</em>
              </h2>

              <div className="contact-direct">
                <span className="mono-meta">DIRECT EMAIL</span>
                <a className="direct-email-link" href={`mailto:${email}`}>
                  {email} ↗
                </a>
              </div>
            </div>

            <div className="contact-composer">
              <div className="composer-section">
                <span className="mono-meta">01 / SELECT DISCIPLINE</span>
                <div className="enquiry-options" role="radiogroup" aria-label="Enquiry type">
                  {ENQUIRY_TYPES.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={enquiryType === opt.id}
                      className={`enquiry-chip ${enquiryType === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setEnquiryType(opt.id)}
                    >
                      <strong>{opt.label}</strong>
                      <small>{opt.hint}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="composer-fields">
                <label>
                  <span>02 / YOUR NAME OR BRAND</span>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Studio / Brand name"
                  />
                </label>

                <label>
                  <span>03 / PROJECT BRIEF</span>
                  <textarea
                    rows={3}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder={`Tell me about your ${selectedTopic.label.toLowerCase()} goals and timeline...`}
                  />
                </label>
              </div>

              <div className="composer-summary">
                <div>
                  <span className="mono-meta">INDICATIVE SCOPE</span>
                  <strong>
                    {highEstimate > 0
                      ? `₹${formatINR(lowEstimate)} – ₹${formatINR(highEstimate)}`
                      : enquiryType === 'web'
                        ? 'Custom website quote'
                        : 'Select deliverables above or send brief'}
                  </strong>
                </div>

                <div className="composer-actions">
                  <a className="btn-lime" href={mailtoHref}>
                    <span>Send enquiry</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <button type="button" className="btn-copy" onClick={handleCopy}>
                    {copied ? 'Copied to clipboard ✓' : 'Copy brief'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <footer className="studio-footer">
            <a className="footer-brand" href="#hero">
              {name}
              <span>.</span>
            </a>
            <span className="mono-meta">
              {studio} · WEB / GRAPHIC / MOTION · INDIA
            </span>
            <a className="footer-top" href="#hero">
              BACK TO TOP ↑
            </a>
          </footer>
        </div>
      </section>
    </>
  );
}
