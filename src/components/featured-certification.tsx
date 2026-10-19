import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  ListChecks,
  Star,
  Trophy,
} from "lucide-react";

export function FeaturedCertificationSection() {
  const exploreUrl = "https://scaacademy.study";

  return (
    <section className="featured-cert-section section-pad" aria-labelledby="featured-cert-heading">
      <div className="featured-cert-header">
        <h2 id="featured-cert-heading" className="featured-cert-title">
          Featured Certification
        </h2>
        <span className="featured-cert-count">1 available</span>
      </div>

      <div className="featured-cert-grid">
        {/* Left Card: Vibrant Yellow Card */}
        <div className="cert-card-yellow">
          <div className="cert-badge-icon">
            <Award className="w-8 h-8 text-[var(--cobalt)]" strokeWidth={2.2} />
          </div>

          <h3 className="cert-title">Critical Thinking &amp; Strategic Problem Solving</h3>

          <div className="cert-rating-row">
            <span className="cert-rating-score">4.85/5</span>
            <div className="cert-stars" aria-label="Rating: 4.85 out of 5 stars">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400 inline-block" />
              ))}
            </div>
            <span className="cert-rating-count">(124)</span>
          </div>

          <p className="cert-tagline">Competency Assessment · Final Examination</p>

          <div className="cert-meta-row">
            <span className="cert-meta-item">
              <ListChecks className="w-4 h-4 text-neutral-800 shrink-0" />
              <span>50 questions</span>
            </span>
            <span className="cert-meta-item">
              <Clock className="w-4 h-4 text-neutral-800 shrink-0" />
              <span>1hr</span>
            </span>
          </div>

          <p className="cert-description">
            Demonstrate your ability to analyze complex situations, evaluate information, make sound
            decisions, and develop effective solutions.
          </p>

          <div className="cert-audience-block">
            <h4 className="cert-audience-label">Designed for</h4>
            <p className="cert-audience-text">
              Employees · Entrepreneurs · Managers · Students · Professionals across all industries
            </p>
          </div>

          <hr className="cert-divider-yellow" />

          <div className="cert-fee-block">
            <span className="cert-fee-label">Certification Fee</span>
            <div className="cert-fee-amount">₦150,000</div>
          </div>
        </div>

        {/* Right Card: White / Paper Card */}
        <div className="cert-card-white">
          {/* 1. Qualification */}
          <div className="cert-section-block">
            <div className="cert-section-header">
              <CheckCircle2 className="w-6 h-6 text-[var(--cobalt)] shrink-0" />
              <h3 className="cert-section-title">Qualification</h3>
            </div>
            <p className="cert-section-desc">
              Candidates who achieve a minimum score of <strong>70%</strong> in the final
              examination will earn the Professional Certification in Critical Thinking &amp;
              Strategic Problem Solving.
            </p>
          </div>

          {/* 2. Excellence Distinction */}
          <div className="cert-section-block">
            <div className="cert-section-header">
              <Trophy className="w-6 h-6 text-[var(--cobalt)] shrink-0" />
              <h3 className="cert-section-title">Excellence Distinction</h3>
            </div>
            <p className="cert-section-desc">
              Candidates who achieve <strong>above 90%</strong> will receive the SCA Excellence
              Distinction and qualify for:
            </p>

            <ul className="cert-perks-list">
              <li>
                <CheckCircle2 className="w-4 h-4 text-[var(--cobalt)] shrink-0 mt-0.5" />
                <span>Full refund of the certification fee</span>
              </li>
              <li>
                <CheckCircle2 className="w-4 h-4 text-[var(--cobalt)] shrink-0 mt-0.5" />
                <span>
                  One HP device: HP ProBook 11 x360 Touchscreen, Intel Celeron, 4GB RAM, 128GB SSD,
                  Windows 10 Pro.
                </span>
              </li>
              <li>
                <CheckCircle2 className="w-4 h-4 text-[var(--cobalt)] shrink-0 mt-0.5" />
                <span>1 Month Premium Membership</span>
              </li>
              <li>
                <CheckCircle2 className="w-4 h-4 text-[var(--cobalt)] shrink-0 mt-0.5" />
                <span>A professional certification</span>
              </li>
              <li>
                <CheckCircle2 className="w-4 h-4 text-[var(--cobalt)] shrink-0 mt-0.5" />
                <span>SCA Badge of Honour</span>
              </li>
            </ul>

            <p className="cert-deadline">
              <strong>Deadline for excellence distinction:</strong> January 15, 2027
            </p>
          </div>

          <hr className="cert-divider-white" />

          <p className="cert-eligibility">
            <strong>Eligible countries:</strong> All African countries.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="featured-cert-actions">
        <a href={exploreUrl} target="_blank" rel="noopener noreferrer" className="cert-btn-primary">
          <span>Explore Certification</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </a>

        <a
          href={exploreUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="cert-btn-secondary"
        >
          <span>Explore other certifications</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </section>
  );
}
