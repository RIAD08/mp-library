"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type FeedbackType = "opinion" | "suggestion" | "bug" | "autre";
type FormStatus = "idle" | "submitting" | "success" | "error";

type FieldErrors = {
  email?: string;
  message?: string;
};

const feedbackTypes: {
  value: FeedbackType;
  label: string;
  description: string;
}[] = [
  {
    value: "opinion",
    label: "Opinion",
    description: "Partager un avis général",
  },
  {
    value: "suggestion",
    label: "Suggestion",
    description: "Proposer une amélioration",
  },
  {
    value: "bug",
    label: "Signaler un bug",
    description: "Décrire un problème technique",
  },
  {
    value: "autre",
    label: "Autre",
    description: "Tout autre type de retour",
  },
];

const inputClasses =
  "mt-2 w-full rounded-xl border bg-background px-4 py-3 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted/70 focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FeedbackForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<FeedbackType>("opinion");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const submittingRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const isSubmitting = status === "submitting";

  useEffect(() => {
    if (status === "success" || status === "error") {
      feedbackRef.current?.focus();
    }
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;

    const trimmedMessage = message.trim();
    const trimmedEmail = email.trim();
    const nextErrors: FieldErrors = {};

    if (trimmedMessage.length < 5) {
      nextErrors.message =
        "Le message doit contenir au moins 5 caractères.";
    } else if (trimmedMessage.length > 2000) {
      nextErrors.message =
        "Le message ne doit pas dépasser 2000 caractères.";
    }

    if (trimmedEmail && !emailPattern.test(trimmedEmail)) {
      nextErrors.email = "Veuillez saisir une adresse email valide.";
    }

    if (nextErrors.message || nextErrors.email) {
      setFieldErrors(nextErrors);
      setSubmitError("");
      setStatus("idle");

      if (nextErrors.message) {
        messageRef.current?.focus();
      } else {
        emailRef.current?.focus();
      }
      return;
    }

    submittingRef.current = true;
    setFieldErrors({});
    setSubmitError("");
    setSuccessMessage("");
    setStatus("submitting");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          type,
          message: trimmedMessage,
          website,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        message?: string;
      } | null;

      if (!response.ok || !data?.success) {
        setSubmitError(
          data?.error ??
            "Une erreur est survenue lors de l'envoi. Veuillez réessayer.",
        );
        setStatus("error");
        return;
      }

      setSuccessMessage(
        data.message ?? "Votre message a bien été reçu. Vous pouvez envoyer un autre retour si nécessaire.",
      );

      setName("");
      setEmail("");
      setType("opinion");
      setMessage("");
      setWebsite("");
      setStatus("success");
    } catch {
      setSubmitError(
        "Impossible de contacter le serveur. Vérifiez votre connexion puis réessayez.",
      );
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="rounded-2xl border border-line bg-surface p-5 shadow-xs transition-colors sm:p-8"
    >
      <div aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <div
            ref={feedbackRef}
            tabIndex={-1}
            role="status"
            className="mb-6 flex items-start gap-3 rounded-xl border border-brand/30 bg-brand/5 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <svg
              className="mt-0.5 h-5 w-5 shrink-0 text-brand"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="text-sm font-semibold text-heading">
                Merci pour votre retour
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">
                {successMessage}
              </p>
            </div>
          </div>
        )}

        {status === "error" && submitError && (
          <div
            ref={feedbackRef}
            tabIndex={-1}
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/50 bg-red-500/5 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <svg
              className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
            <div>
              <p className="text-sm font-semibold text-heading">
                L&apos;envoi n&apos;a pas abouti
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">{submitError}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="feedback-name"
            className="text-sm font-semibold text-heading"
          >
            Nom{" "}
            <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <input
            id="feedback-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Votre nom"
            className={`${inputClasses} border-line`}
          />
        </div>

        <div>
          <label
            htmlFor="feedback-email"
            className="text-sm font-semibold text-heading"
          >
            Email{" "}
            <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <input
            ref={emailRef}
            id="feedback-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={200}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) {
                setFieldErrors((current) => ({
                  ...current,
                  email: undefined,
                }));
              }
            }}
            placeholder="vous@exemple.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "feedback-email-error" : undefined
            }
            className={`${inputClasses} ${
              fieldErrors.email ? "border-red-500" : "border-line"
            }`}
          />
          {fieldErrors.email && (
            <p
              id="feedback-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-heading">
          Type de retour{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
          <span className="sr-only"> (obligatoire)</span>
        </legend>
        <p className="mt-1 text-xs text-muted">
          Choisissez la catégorie qui correspond le mieux à votre message.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {feedbackTypes.map((option) => {
            const selected = type === option.value;

            return (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                  selected
                    ? "border-brand bg-brand/5 shadow-xs"
                    : "border-line bg-background hover:bg-surface-alt"
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value={option.value}
                  checked={selected}
                  onChange={() => setType(option.value)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--brand)]"
                />
                <span>
                  <span className="block text-sm font-semibold text-heading">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">
                    {option.description}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6">
        <div className="flex items-baseline justify-between gap-4">
          <label
            htmlFor="feedback-message"
            className="text-sm font-semibold text-heading"
          >
            Message{" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
            <span className="sr-only"> (obligatoire)</span>
          </label>
          <span
            id="feedback-message-count"
            className="shrink-0 text-xs tabular-nums text-muted"
          >
            {message.length} / 2000
          </span>
        </div>
        <textarea
          ref={messageRef}
          id="feedback-message"
          name="message"
          rows={7}
          required
          minLength={5}
          maxLength={2000}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (fieldErrors.message) {
              setFieldErrors((current) => ({
                ...current,
                message: undefined,
              }));
            }
          }}
          placeholder="Décrivez votre opinion, votre suggestion ou le problème rencontré…"
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={`feedback-message-hint feedback-message-count${
            fieldErrors.message ? " feedback-message-error" : ""
          }`}
          className={`${inputClasses} resize-y ${
            fieldErrors.message ? "border-red-500" : "border-line"
          }`}
        />
        <p id="feedback-message-hint" className="mt-1.5 text-xs text-muted">
          Entre 5 et 2000 caractères.
        </p>
        {fieldErrors.message && (
          <p
            id="feedback-message-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from users and assistive technologies, left empty by humans. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-9999px",
          top: 0,
          width: "1px",
          height: "1px",
          overflow: "hidden",
        }}
      >
        <label htmlFor="feedback-website">Site web</label>
        <input
          id="feedback-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-muted">
          <span className="text-red-600" aria-hidden="true">
            *
          </span>{" "}
          Champs obligatoires. Votre message est transmis à l&apos;équipe CPGE
          Library.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-on-brand shadow-sm transition-all hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <svg
                className="h-4 w-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Envoi en cours…
            </>
          ) : (
            "Envoyer mon retour"
          )}
        </button>
      </div>
    </form>
  );
}
