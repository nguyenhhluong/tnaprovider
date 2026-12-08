import { useState, useEffect } from "react";
import { SEO } from "../components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import { SectionTitle } from "../components/ui/SectionTitle";
import { Button } from "../components/ui/Button";
import { BookingCTA } from "../components/sections/BookingCTA";
import { projects } from "../data/projects";
import { MapPin, Phone, Mail, Clock, CheckCircle2, AlertCircle } from "lucide-react";

export function Contact() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("project");
  const source = searchParams.get("source");
  const prefillProject = projects.find((p) => p.id === projectId);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    service: "",
    location: "",
    budget: "",
    targetDate: "",
    message: "",
    requestCallback: false,
    callbackTime: "",
    privacyConsent: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [emailDraftUrl, setEmailDraftUrl] = useState<string | null>(null);

  useEffect(() => {
    if (prefillProject) {
      setFormData((prev) => ({
        ...prev,
        message: `I am interested in a similar project to: ${prefillProject.title}.`,
      }));
    }
  }, [prefillProject]);

  const validateField = (name: string, value: string | boolean) => {
    let error = "";
    switch (name) {
      case "firstName":
        if (!value) error = "First name is required";
        break;
      case "lastName":
        if (!value) error = "Last name is required";
        break;
      case "email":
        if (!value) {
          error = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value as string)) {
          error = "Invalid email format";
        }
        break;
      case "phone":
        if (!value) {
          error = "Phone number is required";
        } else if (!/^[\d\s+()-]{8,20}$/.test(value as string)) {
          error = "Invalid phone number";
        }
        break;
      case "service":
        if (!value) error = "Please select a project type";
        break;
      case "location":
        if (!value) error = "Location is required";
        break;
      case "budget":
        if (!value) error = "Please select a budget range";
        break;
      case "targetDate":
        if (!value) error = "Please select a target start date";
        break;
      case "message":
        if (!value) error = "Message is required";
        else if ((value as string).length < 10) error = "Message must be at least 10 characters";
        break;
      case "callbackTime":
        if (formData.requestCallback && !value) error = "Please select a preferred time";
        break;
      case "privacyConsent":
        if (!value) error = "You must agree to the Privacy Policy";
        break;
      default:
        break;
    }
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    setFormData((prev) => ({ ...prev, [name]: val }));
    setEmailDraftUrl(null);

    const error = validateField(name, val);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    const error = validateField(name, val);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) newErrors[key] = error;
    });

    if (formData.requestCallback && !formData.callbackTime) {
      newErrors.callbackTime = "Please select a preferred time";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        const serviceLabels: Record<string, string> = {
          joinery: "Custom Joinery Manufacturing",
          shopfitting: "Shopfitting & Fitouts",
          construction: "Commercial Construction",
          "cabinet-making": "Cabinet Making",
          design: "Design & Planning",
        };
        const budgetLabels: Record<string, string> = {
          under50k: "Under $50k",
          "50k-100k": "$50k - $100k",
          "100k-250k": "$100k - $250k",
          "250k-500k": "$250k - $500k",
          "500k+": "$500k+",
        };
        const targetDateLabels: Record<string, string> = {
          asap: "ASAP",
          "1-3months": "1-3 Months",
          "3-6months": "3-6 Months",
          "6months+": "6+ Months",
        };
        const callbackTimeLabels: Record<string, string> = {
          morning: "Morning (8:00 AM - 12:00 PM)",
          afternoon: "Afternoon (12:00 PM - 5:00 PM)",
          evening: "Evening (After 5:00 PM)",
        };
        const details = [
          `Name: ${formData.firstName} ${formData.lastName}`,
          `Email: ${formData.email}`,
          `Phone: ${formData.phone}`,
          `Project type: ${serviceLabels[formData.service] || formData.service}`,
          `Project location: ${formData.location}`,
          `Budget range: ${budgetLabels[formData.budget] || formData.budget}`,
          `Target start date: ${targetDateLabels[formData.targetDate] || formData.targetDate}`,
          `Request a callback: ${formData.requestCallback ? "Yes" : "No"}`,
          ...(formData.requestCallback
            ? [`Preferred callback time: ${callbackTimeLabels[formData.callbackTime] || formData.callbackTime}`]
            : []),
          ...(prefillProject ? [`Related project: ${prefillProject.title}`] : []),
          ...(source ? [`Enquiry source: ${source}`] : []),
          "",
          "Project details:",
          formData.message,
        ].join("\n");
        const subject = `Quote request - ${formData.firstName} ${formData.lastName}`;
        const mailtoUrl = `mailto:info@tnaprovider.com.au?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(details)}`;

        setEmailDraftUrl(mailtoUrl);
      } catch {
        setSubmitError(
          "We couldn't prepare your email draft. Please email info@tnaprovider.com.au or call 0406 409 668. Your form details are still here to copy."
        );
      }
    }
  };

  return (
    <div className="flex flex-col min-h-screen pt-24">
      <SEO
        title="Contact TNA Provider | Get a Quote for Your Commercial Project"
        description="Contact TNA Provider for a quote on your commercial fitout, joinery, or construction project. Sydney-based team serving all of Australia."
        canonical="https://tnaprovider.com.au/contact"
        ogImage="https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=80&w=1200&h=630&fit=crop"
      />
      {/* Hero */}
      <section className="bg-brand-darker text-white py-24 md:py-32 relative overflow-hidden">
        <div className="container relative z-10 mx-auto px-4 md:px-8">
          <div className="max-w-3xl">
            <SectionTitle
              as="h1"
              subtitle="Get a Quote"
              title="Tell Us About Your Project"
              light
            />
            <p className="mt-6 text-xl text-gray-300 leading-relaxed">
              Fill in the details below and we'll get back to you with a quote.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-24 bg-brand-gray dark:bg-brand-darker">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <div className="bg-white dark:bg-gray-900 p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <h3 className="text-3xl font-display font-bold text-brand-dark dark:text-white mb-8">
                Request a Quote
              </h3>

              {emailDraftUrl && (
                <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg" role="status">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-green-800 dark:text-green-200">
                      <p className="font-semibold">Your email draft is ready, but has not been sent.</p>
                      <p className="mt-1">Open the draft and select Send to submit your request. If your email app does not open, email info@tnaprovider.com.au and copy the details from this form.</p>
                      <a href={emailDraftUrl} className="inline-flex mt-3 font-semibold underline underline-offset-2">
                        Open Email Draft
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg flex items-start gap-3" role="alert">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800 dark:text-amber-200">
                    {submitError}
                  </div>
                </div>
              )}

              {prefillProject && (
                    <div className="mb-6 p-4 bg-brand-accent/5 border border-brand-accent/20 rounded-lg">
                      <p className="text-sm text-brand-dark dark:text-gray-200">
                        You are inquiring about a project similar to:{" "}
                        <strong>{prefillProject.title}</strong>
                      </p>
                    </div>
              )}

                  <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label htmlFor="firstName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          First Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          aria-required="true"
                          aria-invalid={!!errors.firstName}
                          aria-describedby={errors.firstName ? "firstName-error" : undefined}
                          className={`h-12 px-4 rounded-lg border ${
                            errors.firstName
                              ? "border-red-500 focus:ring-red-500"
                              : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                          } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                          placeholder="John"
                        />
                        {errors.firstName && (
                          <span id="firstName-error" className="text-xs text-red-500" role="alert">
                            {errors.firstName}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <label htmlFor="lastName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Last Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          aria-required="true"
                          aria-invalid={!!errors.lastName}
                          aria-describedby={errors.lastName ? "lastName-error" : undefined}
                          className={`h-12 px-4 rounded-lg border ${
                            errors.lastName
                              ? "border-red-500 focus:ring-red-500"
                              : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                          } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                          placeholder="Doe"
                        />
                        {errors.lastName && (
                          <span id="lastName-error" className="text-xs text-red-500" role="alert">
                            {errors.lastName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="email" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-required="true"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className={`h-12 px-4 rounded-lg border ${
                          errors.email
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                        } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                        placeholder="john@example.com"
                      />
                      {errors.email && (
                        <span id="email-error" className="text-xs text-red-500" role="alert">
                          {errors.email}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="phone" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-required="true"
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? "phone-error" : undefined}
                        className={`h-12 px-4 rounded-lg border ${
                          errors.phone
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                        } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                        placeholder="0406 409 668"
                      />
                      {errors.phone && (
                        <span id="phone-error" className="text-xs text-red-500" role="alert">
                          {errors.phone}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="service" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Project Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="service"
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-required="true"
                        aria-invalid={!!errors.service}
                        aria-describedby={errors.service ? "service-error" : undefined}
                        className={`h-12 px-4 rounded-lg border ${
                          errors.service
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                        } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                      >
                        <option value="">Select a service...</option>
                        <option value="joinery">Custom Joinery Manufacturing</option>
                        <option value="shopfitting">Shopfitting & Fitouts</option>
                        <option value="construction">Commercial Construction</option>
                        <option value="cabinet-making">Cabinet Making</option>
                        <option value="design">Design & Planning</option>
                      </select>
                      {errors.service && (
                        <span id="service-error" className="text-xs text-red-500" role="alert">
                          {errors.service}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="location" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Project Location <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-required="true"
                        aria-invalid={!!errors.location}
                        aria-describedby={errors.location ? "location-error" : undefined}
                        className={`h-12 px-4 rounded-lg border ${
                          errors.location
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                        } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                        placeholder="e.g. Sydney CBD, NSW"
                      />
                      {errors.location && (
                        <span id="location-error" className="text-xs text-red-500" role="alert">
                          {errors.location}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label htmlFor="budget" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Budget Range <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="budget"
                          name="budget"
                          value={formData.budget}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          aria-required="true"
                          aria-invalid={!!errors.budget}
                          aria-describedby={errors.budget ? "budget-error" : undefined}
                          className={`h-12 px-4 rounded-lg border ${
                            errors.budget
                              ? "border-red-500 focus:ring-red-500"
                              : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                          } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                        >
                          <option value="">Select budget range...</option>
                          <option value="under50k">Under $50k</option>
                          <option value="50k-100k">$50k - $100k</option>
                          <option value="100k-250k">$100k - $250k</option>
                          <option value="250k-500k">$250k - $500k</option>
                          <option value="500k+">$500k+</option>
                        </select>
                        {errors.budget && (
                          <span id="budget-error" className="text-xs text-red-500" role="alert">
                            {errors.budget}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <label htmlFor="targetDate" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Target Start Date <span className="text-red-500">*</span>
                        </label>
                        <select
                          id="targetDate"
                          name="targetDate"
                          value={formData.targetDate}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          aria-required="true"
                          aria-invalid={!!errors.targetDate}
                          aria-describedby={errors.targetDate ? "targetDate-error" : undefined}
                          className={`h-12 px-4 rounded-lg border ${
                            errors.targetDate
                              ? "border-red-500 focus:ring-red-500"
                              : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                          } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                        >
                          <option value="">Select target start...</option>
                          <option value="asap">ASAP</option>
                          <option value="1-3months">1-3 Months</option>
                          <option value="3-6months">3-6 Months</option>
                          <option value="6months+">6+ Months</option>
                        </select>
                        {errors.targetDate && (
                          <span id="targetDate-error" className="text-xs text-red-500" role="alert">
                            {errors.targetDate}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="message" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Project Details <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        rows={5}
                        aria-required="true"
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? "message-error" : undefined}
                        className={`p-4 rounded-lg border ${
                          errors.message
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                        } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors resize-none`}
                        placeholder="Tell us about your project scope, timeline, and budget..."
                      />
                      {errors.message && (
                        <span id="message-error" className="text-xs text-red-500" role="alert">
                          {errors.message}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 p-4 bg-brand-gray dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="requestCallback"
                          name="requestCallback"
                          checked={formData.requestCallback}
                          onChange={handleChange}
                          aria-checked={formData.requestCallback}
                          className="w-5 h-5 rounded border-gray-300 text-brand-accent focus:ring-brand-accent"
                        />
                        <label htmlFor="requestCallback" className="text-sm font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                          Request a Callback
                        </label>
                      </div>

                      {formData.requestCallback && (
                        <div className="flex flex-col gap-2 pl-8">
                          <label htmlFor="callbackTime" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Preferred Time <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="callbackTime"
                            name="callbackTime"
                            value={formData.callbackTime}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-required="true"
                            aria-invalid={!!errors.callbackTime}
                            aria-describedby={errors.callbackTime ? "callbackTime-error" : undefined}
                            className={`h-12 px-4 rounded-lg border ${
                              errors.callbackTime
                                ? "border-red-500 focus:ring-red-500"
                                : "border-gray-300 dark:border-gray-700 focus:border-brand-accent focus:ring-brand-accent"
                            } bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:outline-none focus:ring-1 transition-colors`}
                          >
                            <option value="">Select preferred time...</option>
                            <option value="morning">Morning (8:00 AM - 12:00 PM)</option>
                            <option value="afternoon">Afternoon (12:00 PM - 5:00 PM)</option>
                            <option value="evening">Evening (After 5:00 PM)</option>
                          </select>
                          {errors.callbackTime && (
                            <span id="callbackTime-error" className="text-xs text-red-500" role="alert">
                              {errors.callbackTime}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Privacy Consent */}
                    <div className="flex flex-row gap-3 items-start">
                      <input
                        type="checkbox"
                        id="privacyConsent"
                        name="privacyConsent"
                        checked={formData.privacyConsent}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-checked={formData.privacyConsent}
                        className="mt-1 w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-brand-accent focus:ring-brand-accent"
                      />
                      <label htmlFor="privacyConsent" className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                        I have read and agree to the{" "}
                        <Link to="/privacy-policy" target="_blank" className="text-brand-accent hover:underline">
                          Privacy Policy
                        </Link>{" "}
                        and{" "}
                        <Link to="/terms-of-service" target="_blank" className="text-brand-accent hover:underline">
                          Terms of Service
                        </Link>
                        .
                      </label>
                    </div>
                    {errors.privacyConsent && (
                      <span id="privacyConsent-error" className="text-xs text-red-500" role="alert">
                        {errors.privacyConsent}
                      </span>
                    )}

                    <Button type="submit" size="lg" className="w-full mt-2">
                      Prepare Email Request
                    </Button>
                  </form>
            </div>

            {/* Contact Details */}
            <div className="flex flex-col gap-12">
              <div className="flex flex-col gap-8">
                <SectionTitle subtitle="Contact Information" title="We're Here to Help" />
                <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                  Our team is ready to discuss your next commercial project. Reach out via phone,
                  email, or visit our office.
                </p>
              </div>

              <div className="flex flex-col gap-8">
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-center text-brand-accent flex-shrink-0">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-brand-dark dark:text-white mb-2">
                      Office & Manufacturing
                    </h4>
                    <a
                      href="https://www.google.com/maps/dir/?api=1&destination=16%2F46+Wellington+Road+South+Granville+NSW+2142"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-600 dark:text-gray-400 hover:text-brand-accent dark:hover:text-brand-accent transition-colors"
                    >
                      16/46 Wellington Road
                      <br />
                      South Granville, NSW, 2142
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-center text-brand-accent flex-shrink-0">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-brand-dark dark:text-white mb-2">Phone</h4>
                    <a
                      href="tel:0406409668"
                      className="text-gray-600 dark:text-gray-400 hover:text-brand-accent dark:hover:text-brand-accent transition-colors text-lg"
                    >
                      0406 409 668
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-center text-brand-accent flex-shrink-0">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-brand-dark dark:text-white mb-2">Email</h4>
                    <a
                      href="mailto:info@tnaprovider.com.au"
                      className="text-gray-600 dark:text-gray-400 hover:text-brand-accent dark:hover:text-brand-accent transition-colors text-lg"
                    >
                      info@tnaprovider.com.au
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-center text-brand-accent flex-shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-brand-dark dark:text-white mb-2">
                      Business Hours
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      Monday - Friday: 7:00 AM - 5:00 PM
                      <br />
                      Saturday: By Appointment
                      <br />
                      Sunday: Closed
                    </p>
                    <p className="text-sm text-brand-accent mt-2 font-medium">
                      * After-hours construction work available upon request.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-center text-brand-accent flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-brand-dark dark:text-white mb-2">
                      Company Details
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      TNA Provider Pty Ltd
                      <br />
                      ABN: 80 664 454 924
                    </p>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className="w-full h-64 rounded-2xl overflow-hidden mt-4">
                <iframe
                  src="https://www.google.com/maps?q=16%2F46+Wellington+Road+South+Granville+NSW+2142&output=embed&z=15"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="TNA Provider Office Location"
                />
              </div>

              {/* Booking CTA */}
              <BookingCTA />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
