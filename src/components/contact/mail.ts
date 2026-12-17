import { brand } from "@/lib/data";

export type Question = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

/**
 * Chrome on Windows drops a mailto: link of more than 2048 characters without a
 * word. Arabic counts six characters a letter once it is encoded, so this is
 * reached sooner than it looks.
 */
const MAX_URL = 2000;

/** The e-mail as plain text, the way it lands in the visitor's mail app. */
export function composeBody({ name, email, message }: Question) {
  return [message, `Name: ${name}\nEmail: ${email}`].filter(Boolean).join("\n\n");
}

const mailto = (subject: string, body: string) =>
  `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;

/** The link that opens the mail app; `complete` is false when the text was too long to travel in it. */
export function composeMail(question: Question) {
  const url = mailto(question.subject, composeBody(question));
  if (url.length <= MAX_URL) return { url, complete: true };
  return { url: mailto(question.subject.slice(0, 150), ""), complete: false };
}

/** Copies text, also where the modern clipboard is not available (plain http). */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const focused = document.activeElement;
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;inset:0;opacity:0";
    document.body.append(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    return done;
  }
}
