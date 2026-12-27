import { useCallback, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import Stretch from "../Components/common/Stretch";
import { SOCIAL } from "../lib/profile";
import {
  CONTACT_EMAIL,
  buildMailtoFallback,
  sendContactMessage,
  validateContactForm,
} from "../lib/contactService";

const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };
const IDLE = { state: "idle", msg: "" };

export default function ContactUs() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState(IDLE);

  // Bots fill every input they find; humans never see this one.
  const honeypotRef = useRef("");
  const firstFieldRef = useRef(null);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear a field's error as soon as the visitor starts fixing it.
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }, []);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldErrors = validateContactForm(form);
    setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] }));
  }, [form]);

  const mailtoHref = useMemo(() => buildMailtoFallback(form), [form]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status.state === "sending") return;

    if (honeypotRef.current) {
      // Silently pretend it worked - no feedback for the bot to learn from.
      setForm(EMPTY_FORM);
      setStatus({ state: "success", msg: "Message sent. I will get back to you shortly." });
      return;
    }

    const nextErrors = validateContactForm(form);
    setErrors(nextErrors);
    setTouched({ name: true, email: true, subject: true, message: true });

    if (Object.keys(nextErrors).length > 0) {
      setStatus({ state: "error", msg: "Please fix the highlighted fields." });
      firstFieldRef.current?.focus();
      return;
    }

    setStatus({ state: "sending", msg: "" });
    const result = await sendContactMessage(form);

    if (result.ok) {
      setForm(EMPTY_FORM);
      setTouched({});
      setErrors({});
      setStatus({
        state: "success",
        msg: "Message sent. I will get back to you shortly.",
      });
    } else {
      setStatus({ state: "error", msg: result.message, showFallback: true });
    }
  };

  const fieldProps = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: touched[name] ? errors[name] : undefined,
  });

  const sending = status.state === "sending";

  return (
    <section className="world-deploy page-top min-h-screen bg-[var(--bg)] pb-[clamp(5rem,9vw,8rem)] text-[color:var(--fg)]">
      <div className="wrap grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Stretch as="h1" className="text-page !text-[clamp(2.75rem,7vw,7rem)] text-[color:inherit]">
            Tell me <br />what you <br />need
          </Stretch>
          <p className="text-lead mt-8 max-w-[36ch]">
            Work, a collaboration, or an idea that&rsquo;s still rough: my inbox is open.
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-lg">
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="link-line">{CONTACT_EMAIL}</a>
            </li>
            {SOCIAL.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="link-line">
                  {item.label} <ArrowUpRight size={16} aria-hidden="true" className="inline" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5">Based in India, happy to work remotely. Phone number on request.</p>
        </div>

        {/* FORM PANEL */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="contact-form w-full rounded-lg bg-ink-850 p-6 text-mist-300 sm:p-9 lg:col-span-5"
        >
          <h2 className="text-2xl font-medium sm:text-3xl">Send a message</h2>
          <p className="mb-8 mt-2 text-mist-400">I usually reply within a few hours.</p>

          <Input label="Name" autoComplete="name" {...fieldProps("name")} inputRef={firstFieldRef} />
          <Input label="Email" type="email" autoComplete="email" {...fieldProps("email")} />
          <Input label="Subject" {...fieldProps("subject")} />
          <Textarea label="Message" {...fieldProps("message")} />

          {/* Honeypot - hidden from users and assistive tech, tempting to bots. */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="company-website">Company website</label>
            <input
              id="company-website"
              name="company-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              onChange={(e) => {
                honeypotRef.current = e.target.value;
              }}
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="btn btn-solid mt-2 w-full"
          >
            {sending ? (
              <span
                className="w-[18px] h-[18px] rounded-full animate-spin border-2 border-current border-t-transparent"
                aria-hidden="true"
              />
            ) : (
              <ArrowRight size={18} aria-hidden="true" className="order-last" />
            )}
            {sending ? "Sending" : "Send message"}
          </button>

          <div aria-live="polite" role="status">
            {status.msg && (
                <div
                  key={status.msg}
                  className={`animate-riseIn mt-6 p-4 rounded-lg border text-sm flex items-start gap-2 ${
                    status.state === "success"
                      ? "border-[#a9dcff]/50 bg-[#a9dcff]/10 text-[#d6eeff]"
                      : "border-[#ff8a73]/60 bg-[#ff8a73]/10 text-[#ffc9bd]"
                  }`}
                >
                  {status.state === "success" ? (
                    <CheckCircle2 size={18} className="shrink-0 mt-[1px]" aria-hidden="true" />
                  ) : (
                    <AlertCircle size={18} className="shrink-0 mt-[1px]" aria-hidden="true" />
                  )}
                  <span>
                    {status.msg}
                    {status.showFallback && (
                      <>
                        {" "}
                        <a href={mailtoHref} className="underline underline-offset-2 font-medium">
                          Send it by email instead
                        </a>
                        .
                      </>
                    )}
                  </span>
                </div>
              )}
          </div>
        </form>
      </div>
    </section>
  );
}

/* ========== COMPONENTS ========== */

const Input = ({ label, name, error, inputRef, ...props }) => (
  <div className="mb-6">
    <label htmlFor={name} className="font-medium text-mist-50">
      {label}
    </label>
    <input
      {...props}
      id={name}
      name={name}
      ref={inputRef}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${name}-error` : undefined}
      className={`field ${error ? "field-error" : ""}`}
    />
    {error && (
      <p id={`${name}-error`} className="mt-2 text-sm font-medium text-[#ff9d8a]">
        {error}
      </p>
    )}
  </div>
);

const Textarea = ({ label, name, error, ...props }) => (
  <div className="mb-6">
    <label htmlFor={name} className="font-medium text-mist-50">
      {label}
    </label>
    <textarea
      {...props}
      id={name}
      name={name}
      rows={6}
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${name}-error` : undefined}
      className={`field ${error ? "field-error" : ""}`}
    />
    {error && (
      <p id={`${name}-error`} className="mt-2 text-sm font-medium text-[#ff9d8a]">
        {error}
      </p>
    )}
  </div>
);
