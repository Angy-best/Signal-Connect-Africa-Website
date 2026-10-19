import { createContext, useContext, useState, type ReactNode, type FormEvent } from "react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConnectModalContextType {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const ConnectModalContext = createContext<ConnectModalContextType>({
  isOpen: false,
  openModal: () => {},
  closeModal: () => {},
});

export function useConnectModal() {
  return useContext(ConnectModalContext);
}

const ACTION_OPTIONS = [
  "Get Support",
  "Share Your Story",
  "Stay Tuned",
  "Collaborate",
  "Skill Up",
  "Brand Match",
  "Innovate",
] as const;

type ActionType = (typeof ACTION_OPTIONS)[number];

export function ConnectModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return (
    <ConnectModalContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
      <ConnectModalDialog open={isOpen} onClose={closeModal} />
    </ConnectModalContext.Provider>
  );
}

function ConnectModalDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  // Basic Info
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [actionType, setActionType] = useState<ActionType | "">("");

  // Conditional fields
  // Get Support
  const [supportReason, setSupportReason] = useState("");
  const [supportTypes, setSupportTypes] = useState<string[]>([]);

  // Share Your Story
  const [story, setStory] = useState("");
  const [impactStory, setImpactStory] = useState("");
  const [featureStoryPublicly, setFeatureStoryPublicly] = useState<"Yes" | "No" | "">("");

  // Stay Tuned
  const [updatesPhone, setUpdatesPhone] = useState("");
  const [updateMethods, setUpdateMethods] = useState<string[]>([]);
  const [updateInterests, setUpdateInterests] = useState<string[]>([]);
  const [updateFrequency, setUpdateFrequency] = useState("");

  // Collaborate
  const [collabOrgName, setCollabOrgName] = useState("");
  const [collabType, setCollabType] = useState("");
  const [collabIdea, setCollabIdea] = useState("");

  // Skill Up
  const [skillDevelop, setSkillDevelop] = useState("");
  const [learningStyles, setLearningStyles] = useState<string[]>([]);
  const [participatedBefore, setParticipatedBefore] = useState<"Yes" | "No" | "">("");

  // Brand Match
  const [brandOrgName, setBrandOrgName] = useState("");
  const [brandMatchType, setBrandMatchType] = useState("");
  const [brandDescription, setBrandDescription] = useState("");

  // Innovate
  const [innovateIdea, setInnovateIdea] = useState("");
  const [innovateStage, setInnovateStage] = useState("");
  const [innovateSupportNeeded, setInnovateSupportNeeded] = useState("");

  // Wrap Up
  const [websiteSocial, setWebsiteSocial] = useState("");
  const [consentConfirmed, setConsentConfirmed] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const toggleMultiSelect = (list: string[], setList: (val: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setIndustry("");
    setCountry("");
    setPhone("");
    setActionType("");
    setSupportReason("");
    setSupportTypes([]);
    setStory("");
    setImpactStory("");
    setFeatureStoryPublicly("");
    setUpdatesPhone("");
    setUpdateMethods([]);
    setUpdateInterests([]);
    setUpdateFrequency("");
    setCollabOrgName("");
    setCollabType("");
    setCollabIdea("");
    setSkillDevelop("");
    setLearningStyles([]);
    setParticipatedBefore("");
    setBrandOrgName("");
    setBrandMatchType("");
    setBrandDescription("");
    setInnovateIdea("");
    setInnovateStage("");
    setInnovateSupportNeeded("");
    setWebsiteSocial("");
    setConsentConfirmed(false);
    setError(null);
    setIsSuccess(false);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
    if (isSuccess) {
      setTimeout(resetForm, 300);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    // Validation
    if (!fullName.trim() || !email.trim() || !industry.trim() || !country.trim() || !phone.trim()) {
      setError("Please fill out all required basic information fields.");
      return;
    }

    if (!actionType) {
      setError("Please select what you would like to do today.");
      return;
    }

    // Conditional validations
    if (actionType === "Get Support") {
      if (!supportReason.trim() || supportTypes.length === 0) {
        setError("Please complete the required questions under Get Support.");
        return;
      }
    } else if (actionType === "Share Your Story") {
      if (!story.trim() || !impactStory.trim() || !featureStoryPublicly) {
        setError("Please complete all questions under Share Your Story.");
        return;
      }
    } else if (actionType === "Stay Tuned") {
      if (
        !updatesPhone.trim() ||
        updateMethods.length === 0 ||
        updateInterests.length === 0 ||
        !updateFrequency
      ) {
        setError("Please complete all questions under Stay Tuned.");
        return;
      }
    } else if (actionType === "Collaborate") {
      if (!collabOrgName.trim() || !collabType || !collabIdea.trim()) {
        setError("Please complete all questions under Collaborate.");
        return;
      }
    } else if (actionType === "Skill Up") {
      if (!skillDevelop.trim() || learningStyles.length === 0 || !participatedBefore) {
        setError("Please complete all questions under Skill Up.");
        return;
      }
    } else if (actionType === "Brand Match") {
      if (!brandOrgName.trim() || !brandMatchType || !brandDescription.trim()) {
        setError("Please complete all questions under Brand Match.");
        return;
      }
    } else if (actionType === "Innovate") {
      if (!innovateIdea.trim() || !innovateStage || !innovateSupportNeeded) {
        setError("Please complete all questions under Innovate.");
        return;
      }
    }

    if (!consentConfirmed) {
      setError("Please confirm the verification agreement before submitting.");
      return;
    }

    // Compile details
    const details: Record<string, unknown> = {
      website_or_social: websiteSocial.trim() || null,
      consent_confirmed: consentConfirmed,
    };

    if (actionType === "Get Support") {
      details.support_reason = supportReason.trim();
      details.support_types = supportTypes;
    } else if (actionType === "Share Your Story") {
      details.your_story = story.trim();
      details.impact_description = impactStory.trim();
      details.can_feature_publicly = featureStoryPublicly;
    } else if (actionType === "Stay Tuned") {
      details.updates_phone = updatesPhone.trim();
      details.preferred_methods = updateMethods;
      details.interested_updates = updateInterests;
      details.contact_frequency = updateFrequency;
    } else if (actionType === "Collaborate") {
      details.organization_name = collabOrgName.trim();
      details.collaboration_type = collabType;
      details.idea_description = collabIdea.trim();
    } else if (actionType === "Skill Up") {
      details.skills_to_develop = skillDevelop.trim();
      details.preferred_learning_style = learningStyles;
      details.participated_before = participatedBefore;
    } else if (actionType === "Brand Match") {
      details.entity_name = brandOrgName.trim();
      details.match_type_sought = brandMatchType;
      details.brand_description = brandDescription.trim();
    } else if (actionType === "Innovate") {
      details.innovation_idea = innovateIdea.trim();
      details.idea_stage = innovateStage;
      details.support_needed = innovateSupportNeeded;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/submit/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          industry: industry.trim(),
          country: country.trim(),
          phone: phone.trim(),
          action_type: actionType,
          details,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to submit form.");
      }

      setIsSuccess(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 bg-background border-border text-foreground shadow-2xl rounded-none">
        <div className="relative p-6 sm:p-10">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>

          {isSuccess ? (
            <div className="py-12 px-4 text-center max-w-lg mx-auto">
              <CheckCircle2 className="w-16 h-16 mx-auto mb-6 text-primary" />
              <DialogTitle className="font-serif text-3xl sm:text-4xl mb-4 text-foreground">
                Thank You for Connecting with Us!
              </DialogTitle>
              <p className="text-muted-foreground leading-relaxed mb-8 text-base">
                We’ve received your submission and our team will review it shortly. Your responses
                help us connect you with the right opportunities, resources, and people.
              </p>
              <div className="flex justify-center gap-4">
                <Button
                  onClick={handleClose}
                  className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-base"
                >
                  Done
                </Button>
                <Button
                  variant="outline"
                  onClick={resetForm}
                  className="rounded-none border-border px-8 py-6 text-base"
                >
                  Submit Another Response
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-8 border-b border-border pb-6">
                <span className="text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                  Signal Connect Africa
                </span>
                <DialogTitle className="font-serif text-3xl sm:text-4xl mt-2 mb-3 text-foreground font-normal">
                  Signal Connect Africa Form
                </DialogTitle>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Complete this form to begin your connection with Signal Connect Africa. Choose if
                  you want to join our community, get support, share your story, donate, stay tuned
                  for updates, and so much more.
                </p>
                <p className="text-muted-foreground text-sm leading-relaxed mt-2 font-medium">
                  Your responses help us understand your needs and connect you with the right
                  opportunities, resources, and people.
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* SECTION 1: BASIC INFORMATION */}
                <div className="space-y-5">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-primary border-b border-border pb-2">
                    01. Basic Information
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-1.5">
                        Full Name of Individual or Business{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        placeholder="Enter full name or registered business name"
                        className="w-full px-3.5 py-2.5 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Email <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Phone Number <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        placeholder="+234..."
                        className="w-full px-3.5 py-2.5 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Industry / Field <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="text"
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        required
                        placeholder="e.g. Technology, Education, Finance"
                        className="w-full px-3.5 py-2.5 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Country <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        required
                        placeholder="e.g. Nigeria, Ghana, Kenya"
                        className="w-full px-3.5 py-2.5 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: ACTION CHOICE */}
                <div className="space-y-4">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-primary border-b border-border pb-2">
                    02. What would you like to do today? <span className="text-destructive">*</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ACTION_OPTIONS.map((opt) => (
                      <label
                        key={opt}
                        className={`flex items-center gap-3 p-3.5 border cursor-pointer transition-all ${
                          actionType === opt
                            ? "border-primary bg-primary/5 text-foreground font-medium shadow-sm"
                            : "border-border hover:border-primary/50 text-muted-foreground"
                        }`}
                      >
                        <input
                          type="radio"
                          name="actionType"
                          value={opt}
                          checked={actionType === opt}
                          onChange={() => setActionType(opt)}
                          className="accent-primary w-4 h-4"
                        />
                        <span className="text-sm">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* CONDITIONAL SECTION: GET SUPPORT */}
                {actionType === "Get Support" && (
                  <div className="space-y-5 p-5 bg-muted/40 border border-border">
                    <h4 className="font-serif text-lg font-medium text-foreground">Get Support</h4>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Why do you want to get support? <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        value={supportReason}
                        onChange={(e) => setSupportReason(e.target.value)}
                        rows={4}
                        required
                        placeholder="Please describe your circumstances and goals..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        What type of support do you need?{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {["Funding", "Mentorship", "Training", "Network"].map((t) => (
                          <label
                            key={t}
                            className={`flex items-center gap-2 p-2.5 border text-xs cursor-pointer ${
                              supportTypes.includes(t)
                                ? "border-primary bg-primary/10 font-semibold"
                                : "border-border bg-background"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={supportTypes.includes(t)}
                              onChange={() => toggleMultiSelect(supportTypes, setSupportTypes, t)}
                              className="accent-primary"
                            />
                            <span>{t}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* CONDITIONAL SECTION: SHARE YOUR STORY */}
                {actionType === "Share Your Story" && (
                  <div className="space-y-5 p-5 bg-muted/40 border border-border">
                    <h4 className="font-serif text-lg font-medium text-foreground">
                      Share Your Story
                    </h4>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Your Story <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        value={story}
                        onChange={(e) => setStory(e.target.value)}
                        rows={4}
                        required
                        placeholder="Tell us about your background, journey, and aspirations..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Has Signal Connect Africa impacted you? If so, how{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        value={impactStory}
                        onChange={(e) => setImpactStory(e.target.value)}
                        rows={3}
                        required
                        placeholder="Share your experience with our programs or community..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Can we feature your story publicly?{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="flex gap-4">
                        {["Yes", "No"].map((choice) => (
                          <label
                            key={choice}
                            className="flex items-center gap-2 text-sm cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="featurePublicly"
                              value={choice}
                              checked={featureStoryPublicly === choice}
                              onChange={() => setFeatureStoryPublicly(choice as "Yes" | "No")}
                              className="accent-primary"
                            />
                            <span>{choice}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* CONDITIONAL SECTION: STAY TUNED */}
                {actionType === "Stay Tuned" && (
                  <div className="space-y-5 p-5 bg-muted/40 border border-border">
                    <h4 className="font-serif text-lg font-medium text-foreground">Stay Tuned</h4>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Phone number for updates <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="tel"
                        value={updatesPhone}
                        onChange={(e) => setUpdatesPhone(e.target.value)}
                        required
                        placeholder="+234..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Preferred method for receiving updates{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {["Email", "WhatsApp", "SMS"].map((m) => (
                          <label
                            key={m}
                            className={`flex items-center gap-2 p-2.5 border text-xs cursor-pointer ${
                              updateMethods.includes(m)
                                ? "border-primary bg-primary/10 font-semibold"
                                : "border-border bg-background"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={updateMethods.includes(m)}
                              onChange={() => toggleMultiSelect(updateMethods, setUpdateMethods, m)}
                              className="accent-primary"
                            />
                            <span>{m}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        What kind of updates are you most interested in?{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {["Events", "Opportunities", "News", "All"].map((u) => (
                          <label
                            key={u}
                            className={`flex items-center gap-2 p-2.5 border text-xs cursor-pointer ${
                              updateInterests.includes(u)
                                ? "border-primary bg-primary/10 font-semibold"
                                : "border-border bg-background"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={updateInterests.includes(u)}
                              onChange={() =>
                                toggleMultiSelect(updateInterests, setUpdateInterests, u)
                              }
                              className="accent-primary"
                            />
                            <span>{u}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        How often would you like to hear from us?{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="flex gap-4">
                        {["Weekly", "Monthly", "Occasionally"].map((freq) => (
                          <label
                            key={freq}
                            className="flex items-center gap-2 text-sm cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="frequency"
                              value={freq}
                              checked={updateFrequency === freq}
                              onChange={() => setUpdateFrequency(freq)}
                              className="accent-primary"
                            />
                            <span>{freq}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* CONDITIONAL SECTION: COLLABORATE */}
                {actionType === "Collaborate" && (
                  <div className="space-y-5 p-5 bg-muted/40 border border-border">
                    <h4 className="font-serif text-lg font-medium text-foreground">Collaborate</h4>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Organization / Company Name / Individual's Name{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="text"
                        value={collabOrgName}
                        onChange={(e) => setCollabOrgName(e.target.value)}
                        required
                        placeholder="Organization or Individual name"
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Type of collaboration you are proposing{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="flex gap-4">
                        {["Project", "Event", "Program"].map((c) => (
                          <label key={c} className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="radio"
                              name="collabType"
                              value={c}
                              checked={collabType === c}
                              onChange={() => setCollabType(c)}
                              className="accent-primary"
                            />
                            <span>{c}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Brief description of your idea <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        value={collabIdea}
                        onChange={(e) => setCollabIdea(e.target.value)}
                        rows={4}
                        required
                        placeholder="Outline the partnership or collaboration idea..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                )}

                {/* CONDITIONAL SECTION: SKILL UP */}
                {actionType === "Skill Up" && (
                  <div className="space-y-5 p-5 bg-muted/40 border border-border">
                    <h4 className="font-serif text-lg font-medium text-foreground">Skill Up</h4>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        What skills are you looking to develop{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        value={skillDevelop}
                        onChange={(e) => setSkillDevelop(e.target.value)}
                        rows={4}
                        required
                        placeholder="e.g. Software Development, Data Analytics, Digital Marketing..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Preferred learning style <span className="text-destructive">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {["Workshops", "Online Courses", "Mentorship", "Other"].map((s) => (
                          <label
                            key={s}
                            className={`flex items-center gap-2 p-2.5 border text-xs cursor-pointer ${
                              learningStyles.includes(s)
                                ? "border-primary bg-primary/10 font-semibold"
                                : "border-border bg-background"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={learningStyles.includes(s)}
                              onChange={() =>
                                toggleMultiSelect(learningStyles, setLearningStyles, s)
                              }
                              className="accent-primary"
                            />
                            <span>{s}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Have you previously participated in training with us?{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="flex gap-4">
                        {["Yes", "No"].map((ans) => (
                          <label
                            key={ans}
                            className="flex items-center gap-2 text-sm cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="participatedBefore"
                              value={ans}
                              checked={participatedBefore === ans}
                              onChange={() => setParticipatedBefore(ans as "Yes" | "No")}
                              className="accent-primary"
                            />
                            <span>{ans}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* CONDITIONAL SECTION: BRAND MATCH */}
                {actionType === "Brand Match" && (
                  <div className="space-y-5 p-5 bg-muted/40 border border-border">
                    <h4 className="font-serif text-lg font-medium text-foreground">Brand Match</h4>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Individual Name / Business Name <span className="text-destructive">*</span>
                      </label>
                      <input
                        type="text"
                        value={brandOrgName}
                        onChange={(e) => setBrandOrgName(e.target.value)}
                        required
                        placeholder="Your brand or professional name"
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        What type of match are you seeking?{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          "Employment",
                          "Funding a Project",
                          "Sponsorship",
                          "Co-Branding",
                          "Endorsement",
                          "To work on your project",
                        ].map((m) => (
                          <label
                            key={m}
                            className={`flex items-center gap-2 p-2.5 border text-xs cursor-pointer ${
                              brandMatchType === m
                                ? "border-primary bg-primary/10 font-semibold"
                                : "border-border bg-background"
                            }`}
                          >
                            <input
                              type="radio"
                              name="brandMatchType"
                              value={m}
                              checked={brandMatchType === m}
                              onChange={() => setBrandMatchType(m)}
                              className="accent-primary"
                            />
                            <span>{m}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Describe your brand or yourself in detail, including your skills, industry,
                        focus, and what you want in detail.{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        value={brandDescription}
                        onChange={(e) => setBrandDescription(e.target.value)}
                        rows={4}
                        required
                        placeholder="Provide full background and matching objectives..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                )}

                {/* CONDITIONAL SECTION: INNOVATE */}
                {actionType === "Innovate" && (
                  <div className="space-y-5 p-5 bg-muted/40 border border-border">
                    <h4 className="font-serif text-lg font-medium text-foreground">Innovate</h4>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">
                        Describe your innovation idea <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        value={innovateIdea}
                        onChange={(e) => setInnovateIdea(e.target.value)}
                        rows={4}
                        required
                        placeholder="Describe the solution, target audience, and expected impact..."
                        className="w-full p-3 bg-background border border-border text-sm outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        What stage is your idea in? <span className="text-destructive">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {["Concept", "Prototype", "Launch", "Scaling"].map((st) => (
                          <label
                            key={st}
                            className="flex items-center gap-2 text-xs p-2.5 border border-border cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="innovateStage"
                              value={st}
                              checked={innovateStage === st}
                              onChange={() => setInnovateStage(st)}
                              className="accent-primary"
                            />
                            <span>{st}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        What kind of support do you need to bring it to life?{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <div className="flex gap-4">
                        {["Funding", "Partners", "Mentorship"].map((s) => (
                          <label key={s} className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="radio"
                              name="innovateSupport"
                              value={s}
                              checked={innovateSupportNeeded === s}
                              onChange={() => setInnovateSupportNeeded(s)}
                              className="accent-primary"
                            />
                            <span>{s}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SECTION 3: WRAP UP */}
                <div className="space-y-5">
                  <h3 className="text-xs uppercase font-bold tracking-wider text-primary border-b border-border pb-2">
                    03. Wrap Up
                  </h3>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">
                      Website / Social Media (Optional)
                    </label>
                    <input
                      type="text"
                      value={websiteSocial}
                      onChange={(e) => setWebsiteSocial(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 bg-background border border-border text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <label className="flex items-start gap-3 p-3.5 border border-border bg-muted/20 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentConfirmed}
                      onChange={(e) => setConsentConfirmed(e.target.checked)}
                      required
                      className="accent-primary mt-1 w-4 h-4"
                    />
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      By submitting this form, you confirm that the information provided is accurate
                      to the best of your knowledge and agree to be contacted by Signal Connect
                      Africa regarding opportunities, updates, or actions related to your
                      submission. <span className="text-destructive">*</span>
                    </span>
                  </label>
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-sm font-medium min-w-[140px]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...
                      </>
                    ) : (
                      "Submit"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
