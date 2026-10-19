import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import children from "@/assets/signal/children.jpg";
import { SiteFooter, SiteHeader } from "@/components/signal-site";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Signal Connect Africa" },
      {
        name: "description",
        content: "Contact Signal Connect Africa with a question, idea, or partnership proposal.",
      },
      { property: "og:title", content: "Contact Signal Connect Africa" },
      {
        property: "og:description",
        content: "We would love to hear from you. Get in touch with Signal Connect Africa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/submit/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to send message.");
      }

      setIsSuccess(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="inner-page contact-route">
      <SiteHeader />
      <section className="contact-page">
        <div className="contact-hero">
          <img src={children} alt="Children in an African community" />
          <div>
            <p className="eyebrow">Contact us</p>
            <h1>
              We would love
              <br />
              <em>to hear</em> from you
            </h1>
            <p>
              Got a question, idea, or partnership proposal, or just want to say hello? We’re all
              ears.
            </p>
          </div>
        </div>
        <div className="contact-body section-pad">
          <div className="contact-intro">
            <div className="section-kicker light-kicker">
              <span>05</span> Start a conversation
            </div>
            <h2>
              Tell us what’s
              <br />
              on your mind.
            </h2>
            <p>
              Whether you’re a learner, a partner, a volunteer, or a supporter, your message goes
              straight to our team. We read everything and reply as soon as we can.
            </p>
          </div>
          <div className="contact-form">
            {isSuccess ? (
              <div className="p-8 bg-background border border-border text-foreground space-y-4">
                <CheckCircle2 className="w-12 h-12 text-primary" />
                <h3 className="font-serif text-2xl font-medium">Thank You for Reaching Out!</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Your message has been delivered directly to our team. We read every submission and
                  will get back to you as soon as possible.
                </p>
                <Button
                  type="button"
                  onClick={() => setIsSuccess(false)}
                  className="mt-4 rounded-none"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {error && (
                  <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                    {error}
                  </div>
                )}
                <label>
                  Full Name of Individual or Business *
                  <input
                    name="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isSubmitting}
                    autoComplete="name"
                  />
                </label>
                <label>
                  Email *
                  <input
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSubmitting}
                    autoComplete="email"
                  />
                </label>
                <label>
                  What would you like to discuss? *
                  <textarea
                    name="message"
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </label>
                <Button type="submit" disabled={isSubmitting} className="min-w-[160px]">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      Send message <ArrowRight size={18} className="ml-2" />
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
