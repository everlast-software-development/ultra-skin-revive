"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithRef, type SubmitEvent } from "react";
import { Check } from "lucide-react";
import { brand, getProduct } from "@/lib/data";
import { cn } from "@/lib/cn";
import { HIT_AREA } from "./linkStyles";
import { composeBody, composeMail, copyText } from "./mail";
import RoundButton from "./RoundButton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const required = ["name", "email", "subject"] as const;
type FieldName = (typeof required)[number];
type Errors = Partial<Record<FieldName, string>>;

const missing: Record<FieldName, string> = {
  name: "Please enter your name.",
  email: "Please enter your email.",
  subject: "Please enter a subject.",
};

/* ------------------------------------------------------------------ */
/*  Outlined field: the label rests inside like a placeholder and      */
/*  moves up onto the outline once the field is in use                 */
/* ------------------------------------------------------------------ */

/** side padding of the fields; the labels and errors line up with it */
const PAD = "px-[clamp(1.25rem,1.25vw,1.9rem)]";

const box = cn(
  "peer block w-full border border-paper/50 bg-transparent text-start text-paper caret-paper",
  PAD,
  // 16px on touch layouts: anything smaller makes iOS zoom in on focus
  "text-base lg:text-[clamp(0.875rem,0.9vw,1.3rem)]",
  "scroll-mt-40 outline-hidden transition-[border-color,background-color,box-shadow] duration-500 ease-out-expo",
  "hover:border-paper/80 focus:border-paper focus-visible:shadow-[0_0_0_1px_var(--color-paper)]",
  "aria-[invalid=true]:border-[#f2b8b5] aria-[invalid=true]:focus-visible:shadow-[0_0_0_1px_#f2b8b5]",
  "autofill:shadow-[inset_0_0_0_100px_#232323] autofill:[-webkit-text-fill-color:var(--color-paper)]",
);

const floatingLabel = cn(
  "pointer-events-none absolute left-[calc(clamp(1.25rem,1.25vw,1.9rem)-0.4rem)] -translate-y-1/2 px-[0.4rem]",
  "bg-[#232323] font-medium uppercase leading-none text-paper/65",
  "transition-[top,color,font-size] duration-500 ease-out-expo",
  // in use: on the outline
  "top-0 text-[0.8125rem] lg:text-[clamp(0.8125rem,0.7vw,1rem)]",
  "peer-focus:text-paper peer-aria-[invalid=true]:text-[#f2b8b5]",
  // empty and not focused: inside the field
  "peer-[:placeholder-shown:not(:focus):not(:autofill)]:text-[0.875rem]",
  "lg:peer-[:placeholder-shown:not(:focus):not(:autofill)]:text-[clamp(0.8125rem,0.83vw,1.2rem)]",
);

function Field({
  label,
  name,
  error,
  ...input
}: { label: string; name: FieldName; error?: string } & Omit<ComponentPropsWithRef<"input">, "name">) {
  const id = useId();
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        required
        dir="auto"
        placeholder=" "
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(box, "h-[clamp(3.25rem,3.18vw,4.75rem)] rounded-full")}
        {...input}
      />
      <label
        htmlFor={id}
        className={cn(floatingLabel, "peer-[:placeholder-shown:not(:focus):not(:autofill)]:top-1/2")}
      >
        {label}
        <span aria-hidden>*</span>
      </label>
      {/* absolutely placed so an error never shifts the layout */}
      {error && (
        <p
          id={`${id}-error`}
          className={cn(
            PAD,
            "absolute inset-x-0 top-full mt-1.5 text-left text-[clamp(0.8125rem,0.75vw,1.05rem)] leading-tight text-[#f2b8b5]",
          )}
        >
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Form                                                               */
/* ------------------------------------------------------------------ */

/**
 * After "Submit": "ready" = the mail app got the whole message,
 * "paste" = it was too long for a link and travels by clipboard.
 */
type Outcome = { mode: "ready" | "paste"; text: string };

const textButton = cn(
  HIT_AREA,
  "text-paper/70 underline decoration-1 underline-offset-[3px] transition-colors duration-300 hover:text-paper",
);

/**
 * "Send your question". There is no mail server: the form is checked here and
 * handed to the visitor's own mail app, filled in. The site sends and stores
 * nothing, and the text says so. Without JavaScript the browser does much the
 * same through the form's mailto: action (post, so nothing ends up in the URL).
 */
export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLParagraphElement>(null);
  const subject = useRef<HTMLInputElement>(null);
  const suggested = useRef("");
  const messageId = useId();

  const [errors, setErrors] = useState<Errors>({});
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [copied, setCopied] = useState<boolean | null>(null);

  // "Ask about this product" brings ?product=<id>: suggest it as the subject. Read
  // here and not while rendering, so the page itself stays static. A subject the
  // visitor typed is never overwritten.
  useEffect(() => {
    const field = subject.current;
    const product = getProduct(new URLSearchParams(window.location.search).get("product") ?? "");
    if (!field || !product || (field.value && field.value !== suggested.current)) return;
    suggested.current = `About ${product.name}`;
    field.value = suggested.current;
  }, []);

  // the browser's own bubbles only step in when this script is not running
  useEffect(() => {
    if (form.current) form.current.noValidate = true;
  }, []);

  // Next keeps a visited page alive in the background: coming back (say, from another
  // product) starts with the form again, not with the last result
  useEffect(
    () => () => {
      setOutcome(null);
      setCopied(null);
    },
    [],
  );

  // take keyboard and screen-reader users along when the form gives way to the result
  useEffect(() => {
    const el = result.current;
    if (!outcome || !el) return;
    el.focus({ preventScroll: true });
    const { top, bottom } = el.getBoundingClientRect();
    if (top < 100 || bottom > window.innerHeight - 160) el.scrollIntoView({ block: "center" });
  }, [outcome]);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();

    const found: Errors = {};
    for (const key of required) if (!value(key)) found[key] = missing[key];
    if (!found.email && !EMAIL_RE.test(value("email"))) found.email = "Please check your email address.";
    setErrors(found);
    const first = required.find((key) => found[key]);
    if (first) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const question = {
      name: value("name"),
      email: value("email"),
      subject: value("subject"),
      message: value("message"),
    };
    const body = composeBody(question);
    const { url, complete } = composeMail(question);
    setCopied(complete ? null : await copyText(body));
    setOutcome({ mode: complete ? "ready" : "paste", text: `Subject: ${question.subject}\n\n${body}` });
    window.location.assign(url);
  };

  const clearError = (key: FieldName) => () => {
    if (errors[key]) setErrors((now) => ({ ...now, [key]: undefined }));
  };

  const edit = () => {
    setOutcome(null);
    setCopied(null);
    // the form is still inert until this render is through
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[name]")?.focus({ preventScroll: true }));
  };

  return (
    // both states share one grid cell, so the card keeps its height when they swap
    <div className="grid w-full">
      <form
        ref={form}
        action={`mailto:${brand.email}`}
        method="post"
        encType="text/plain"
        onSubmit={handleSubmit}
        inert={!!outcome}
        aria-labelledby="form-title"
        className={cn(
          "col-start-1 row-start-1 flex w-full min-w-0 flex-col items-center",
          "transition-[opacity,translate] duration-700 ease-out-expo",
          outcome ? "pointer-events-none -translate-y-3 opacity-0" : "translate-y-0 opacity-100",
        )}
      >
        <div className="grid w-full gap-[clamp(2.1rem,1.9vw,2.8rem)]">
          <Field
            label="Your name"
            name="name"
            type="text"
            autoComplete="name"
            error={errors.name}
            onChange={clearError("name")}
          />
          <Field
            label="Your email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            error={errors.email}
            onChange={clearError("email")}
          />
          <Field
            ref={subject}
            label="Subject"
            name="subject"
            type="text"
            autoComplete="off"
            error={errors.subject}
            onChange={clearError("subject")}
          />
          <div className="relative">
            <textarea
              id={messageId}
              name="message"
              dir="auto"
              placeholder=" "
              data-lenis-prevent
              className={cn(
                box,
                "h-[clamp(8.5rem,8.6vw,13rem)] resize-none rounded-[clamp(1.6rem,1.6vw,2.4rem)] py-[clamp(1rem,1vw,1.5rem)] leading-[1.35]",
              )}
            />
            <label
              htmlFor={messageId}
              className={cn(
                floatingLabel,
                "peer-[:placeholder-shown:not(:focus):not(:autofill)]:top-[clamp(1.625rem,1.59vw,2.4rem)]",
              )}
            >
              Your message (optional)
            </label>
          </div>
        </div>

        <div className="mt-[clamp(2.25rem,2.6vw,4rem)]">
          <RoundButton>Submit</RoundButton>
        </div>
      </form>

      {/* ------------------------------ result ------------------------------ */}
      <div className="col-start-1 row-start-1 min-w-0 self-center">
        {outcome && (
          <div
            className={cn(
              "flex flex-col items-center text-[clamp(0.9375rem,0.885vw,1.3rem)] leading-[1.4] text-paper/75",
              "translate-y-0 opacity-100 transition-[opacity,translate] delay-150 duration-1000 ease-out-expo",
              "starting:translate-y-4 starting:opacity-0",
            )}
          >
            <span
              aria-hidden
              className="grid size-[clamp(3.5rem,4vw,6rem)] place-items-center rounded-full bg-paper text-ink"
            >
              <Check strokeWidth={1.1} className="size-[clamp(22px,1.5vw,34px)]" />
            </span>
            <p ref={result} tabIndex={-1} className="mt-[clamp(1.25rem,1.6vw,2.4rem)] outline-hidden">
              <span className="serif-i block text-balance text-[clamp(2rem,2.5vw,3.6rem)] leading-[1.04] text-paper">
                {outcome.mode === "ready"
                  ? "Your message is ready in your email app."
                  : "Your message is ready to paste in your email app."}
              </span>{" "}
              <span className="mt-[clamp(0.9rem,1.1vw,1.6rem)] block text-balance">
                {outcome.mode === "ready"
                  ? "Press send there to reach us."
                  : copied
                    ? "It was too long to fill in, so we copied it for you. Paste it there and press send to reach us."
                    : "It was too long to fill in. Copy it here, paste it there and press send to reach us."}
              </span>
            </p>

            <hr className="my-[clamp(1.75rem,2.2vw,3.25rem)] w-full border-paper/25" />

            <p className="text-balance">
              Nothing opened? Copy your message and send it to{" "}
              <a
                href={`mailto:${brand.email}`}
                className={cn(HIT_AREA, "whitespace-nowrap text-paper underline decoration-1 underline-offset-[3px]")}
              >
                {brand.email}
              </a>
            </p>
            <button
              type="button"
              onClick={async () => setCopied(await copyText(outcome.text))}
              className={cn(
                "eyebrow mt-[clamp(1.5rem,1.6vw,2.4rem)] h-[clamp(3rem,3vw,4.5rem)] min-w-[min(100%,15rem)] rounded-full border border-paper/50 px-8",
                "text-[clamp(0.8125rem,0.83vw,1.2rem)] tracking-normal text-paper",
                "transition-[background-color,color,border-color] duration-500 ease-out-expo hover:border-paper hover:bg-paper hover:text-ink",
              )}
            >
              {copied ? "Message copied" : "Copy message"}
            </button>
            <p role="status" className={cn(copied === false ? "mt-3 text-[#f2b8b5]" : "sr-only")}>
              {copied && "Message copied."}
              {copied === false && "Your browser did not allow copying."}
            </p>
            <button type="button" onClick={edit} className={cn(textButton, "mt-[clamp(1.5rem,1.5vw,2.25rem)]")}>
              Change the message
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
