"use client";

import { Description, Field, Label, Switch } from "@headlessui/react";
import {
  BankIcon,
  CreditCardIcon,
  Globe02Icon,
  Mail01Icon,
  Notification01Icon,
  PaletteIcon,
  SparklesIcon,
  UserIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import CardHeading, { cardClass, cardTopClass } from "@/features/dashboard/components/CardHeading";
import useBudgetSettings, { updateBudgetSettings } from "@/features/budgets/useBudgetSettings";
import { warningThreshold } from "@/features/budgets/data";
import { getTheme, settingsStorage as storage, themes, type Theme } from "../storage";

const defaultProfile = {
  firstName: "Siddhesh",
  lastName: "Ghag",
  email: "siddhesh.ghag@example.com",
  phone: "+91 00000 01234",
  country: "India",
  timeZone: "Asia/Kolkata",
  photo: "",
};
const sampleAccounts = [
  { name: "Visa •• 4821", detail: "Credit card · Synced 2 min ago", icon: CreditCardIcon, status: "Connected" },
  { name: "Debit card •• 1190", detail: "Checking · Synced 2 min ago", icon: CreditCardIcon, status: "Connected" },
  { name: "Savings •• 7734", detail: "Bank account · Synced yesterday", icon: BankIcon, status: "Connected" },
  { name: "UPI wallet", detail: "Wallet · Sign-in expired", icon: Wallet01Icon, status: "Needs attention" },
];
const defaultPreferences = {
  theme: "System" as Theme,
  currency: "INR",
  language: "English (India)",
  weekStart: "Monday",
  dateFormat: "DD MMM YYYY",
  renewals: true,
  weeklyInsights: false,
};

type Settings = { profile: typeof defaultProfile; preferences: typeof defaultPreferences };

function readSettings(raw: string | null): Settings {
  try {
    const saved = raw ? JSON.parse(raw) : null;
    return {
      profile: { ...defaultProfile, ...saved?.profile },
      preferences: { ...defaultPreferences, ...saved?.preferences, theme: getTheme(saved?.preferences?.theme) },
    };
  } catch {
    return { profile: defaultProfile, preferences: defaultPreferences };
  }
}

const profileFields = [
  { key: "firstName", label: "First name", type: "text", autoComplete: "given-name", icon: null },
  { key: "lastName", label: "Last name", type: "text", autoComplete: "family-name", icon: null },
  { key: "email", label: "Email", type: "email", autoComplete: "email", icon: Mail01Icon },
  { key: "phone", label: "Phone", type: "tel", autoComplete: "tel", icon: null },
  { key: "country", label: "Country", type: "text", autoComplete: "country-name", icon: Globe02Icon },
  { key: "timeZone", label: "Time zone", type: "text", autoComplete: "off", icon: null },
] as const;

const preferenceFields = [
  { key: "currency", label: "Currency", options: ["INR", "USD", "EUR", "GBP"] },
  { key: "language", label: "Language", options: ["English (India)", "English (US)", "English (UK)"] },
  { key: "weekStart", label: "Week starts on", options: ["Monday", "Sunday", "Saturday"] },
  { key: "dateFormat", label: "Date format", options: ["DD MMM YYYY", "MMM DD, YYYY", "YYYY-MM-DD"] },
] as const;

const themePreviews = {
  Light: "bg-[#f1f5f9]",
  Dark: "bg-neutral-900",
  System: "bg-linear-to-r from-[#f1f5f9] from-50% to-neutral-900 to-50%",
};
const card = `${cardClass} grid content-start gap-4 bg-neutral-50 sm:gap-5 lg:p-6 xl:p-7`;
const fieldClass = "grid min-w-0 gap-1.5 text-sm font-medium text-slate-600";
const inputClass = "min-h-11 w-full min-w-0 rounded-2xl border border-transparent bg-slate-100 px-3.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-blue-600 sm:min-h-12";
const secondaryButton = "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-neutral-300 px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-blue-600";

function SettingSwitch({ label, description, checked, onChange }: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Field className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
      <div>
        <Label className="cursor-pointer text-sm font-semibold">{label}</Label>
        <Description className="mt-0.5 text-xs text-slate-600 sm:text-sm">{description}</Description>
      </div>
      <Switch
        checked={checked}
        onChange={onChange}
        className="group inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 data-checked:bg-[#1257ff]"
      >
        <span aria-hidden="true" className="size-5 rounded-full bg-white shadow-sm transition-transform group-data-checked:translate-x-5" />
      </Switch>
    </Field>
  );
}

export default function SettingsView() {
  const raw = useSyncExternalStore(storage.subscribe, storage.read, () => null);
  const { profile, preferences } = readSettings(raw);
  const [edits, setEdits] = useState<Partial<typeof defaultProfile>>({});
  const [profileStatus, setProfileStatus] = useState("");
  const [photoLoading, setPhotoLoading] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const photoRead = useRef(0);
  const budget = useBudgetSettings().preferences;
  const draft = { ...profile, ...edits };
  const initials = [profile.firstName, profile.lastName].map((name) => name.trim().charAt(0)).join("").toUpperCase();

  function editProfile(key: keyof typeof defaultProfile, value: string) {
    setEdits((current) => ({ ...current, [key]: value }));
    setProfileStatus("");
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const latest = readSettings(storage.read());
    storage.write(JSON.stringify({ ...latest, profile: { ...latest.profile, ...edits } }));
    setEdits({});
    setProfileStatus("Profile saved.");
  }

  function uploadPhoto(file: File) {
    const readId = ++photoRead.current;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
      setPhotoLoading(false);
      setProfileStatus("Choose a JPG, PNG, or WebP image up to 1 MB.");
      return;
    }

    setProfileStatus("");
    setPhotoLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (readId === photoRead.current && typeof reader.result === "string") {
        setPhotoLoading(false);
        editProfile("photo", reader.result);
      }
    };
    reader.onerror = () => {
      if (readId === photoRead.current) {
        setPhotoLoading(false);
        setProfileStatus("Could not read this photo.");
      }
    };
    reader.readAsDataURL(file);
  }

  function changePreference<Key extends keyof typeof defaultPreferences>(
    key: Key,
    value: (typeof defaultPreferences)[Key],
  ) {
    const latest = readSettings(storage.read());
    storage.write(JSON.stringify({ ...latest, preferences: { ...latest.preferences, [key]: value } }));
  }

  return (
    <main aria-labelledby="settings-heading" className="grid min-w-0 gap-4 sm:gap-5">
      <div className="px-1">
        <h1 id="settings-heading" className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">Manage your profile, payment methods, and preferences.</p>
      </div>

      <div className="grid min-w-0 items-start gap-3 sm:gap-4 lg:grid-cols-2">
        <div className="grid min-w-0 gap-3 sm:gap-4">
          <form aria-label="Profile" className={card} onSubmit={saveProfile}>
            <div className={cardTopClass}>
              <CardHeading icon={UserIcon}>Profile</CardHeading>
              <button
                type="submit"
                disabled={!Object.keys(edits).length || photoLoading}
                className="min-h-10 shrink-0 cursor-pointer rounded-full bg-[#1257ff] px-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 enabled:hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-75 sm:px-4"
              >
                Save changes
              </button>
            </div>
            <div className="flex min-w-0 items-center gap-3 sm:gap-5">
              <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-linear-to-br from-blue-600 to-blue-400 text-xl font-semibold text-white sm:size-20 sm:text-2xl lg:size-24 lg:text-3xl">
                {draft.photo ? (
                  <Image src={draft.photo} alt="Profile photo" width={96} height={96} unoptimized className="size-full object-cover" />
                ) : (
                  <span aria-hidden="true">{initials || "S"}</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-lg leading-tight font-semibold wrap-break-word sm:text-xl">{[profile.firstName, profile.lastName].filter(Boolean).join(" ") || "Your profile"}</p>
                {profile.email && <p className="mt-1 text-sm wrap-break-word text-slate-600">{profile.email}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  <input
                    ref={photoInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      if (file) uploadPhoto(file);
                      event.currentTarget.value = "";
                    }}
                  />
                  <button type="button" onClick={() => photoInput.current?.click()} className={`${secondaryButton} bg-neutral-100 hover:bg-neutral-200`}>Upload photo</button>
                  {draft.photo && (
                    <button type="button" onClick={() => {
                      photoRead.current += 1;
                      setPhotoLoading(false);
                      editProfile("photo", "");
                    }} className={`${secondaryButton} hover:bg-neutral-100`}>Remove</button>
                  )}
                </div>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {profileFields.map(({ key, label, type, autoComplete, icon }) => (
                <label key={key} className={fieldClass}>
                  {label}
                  <span className="relative">
                    {icon && (
                      <HugeiconsIcon icon={icon} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-500" />
                    )}
                    <input
                      type={type}
                      autoComplete={autoComplete}
                      value={draft[key]}
                      onChange={(event) => editProfile(key, event.target.value)}
                      maxLength={254}
                      className={`${inputClass} ${icon ? "pl-10" : ""}`}
                    />
                  </span>
                </label>
              ))}
            </div>
            <p role="status" className="text-sm text-slate-600 empty:hidden">{photoLoading ? "Loading photo…" : profileStatus}</p>
          </form>

          <section aria-label="Preferences" className={card}>
            <CardHeading icon={PaletteIcon}>Preferences</CardHeading>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-600">Theme preference</legend>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {themes.map((theme) => (
                  <label key={theme} className="cursor-pointer">
                    <input name="theme" type="radio" checked={preferences.theme === theme} onChange={() => changePreference("theme", theme)} className="peer sr-only" />
                    <span className="grid gap-2 rounded-2xl border border-neutral-300 p-1.5 text-center text-xs font-semibold peer-checked:border-blue-600 peer-checked:ring-1 peer-checked:ring-blue-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-600 sm:p-2 sm:text-sm">
                      <span aria-hidden="true" className={`grid h-14 content-center gap-2 rounded-xl p-2 sm:h-16 ${themePreviews[theme]}`}>
                        <span className="h-2 rounded-full bg-slate-400/50" />
                        <span className="h-4 w-2/5 rounded-md bg-[#1257ff]" />
                      </span>
                      {theme}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {preferenceFields.map(({ key, label, options }) => (
                <label key={key} className={fieldClass}>
                  {label}
                  <select value={preferences[key]} onChange={(event) => changePreference(key, event.target.value)} className={inputClass}>
                    {options.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-600">Theme and regional preferences are saved in this browser.</p>
            <div className="border-t border-slate-200 pt-3.5">
              <SettingSwitch label="Daily limit reminder" description="Show your daily allowance in Budget Alerts." checked={budget.dailyReminder}
                onChange={(dailyReminder) => updateBudgetSettings((current) => ({ ...current, preferences: { ...current.preferences, dailyReminder } }))} />
            </div>
          </section>
        </div>

        <div className="grid min-w-0 gap-3 sm:gap-4">
          <section aria-labelledby="plan-heading" className={`${cardClass} relative grid gap-3 overflow-hidden border-blue-700 bg-[#1257ff] text-white sm:gap-5 lg:p-6 xl:p-7`}>
            <span aria-hidden="true" className="pointer-events-none absolute -right-12 -bottom-48 size-72 rounded-full bg-white/10" />
            <div className="relative flex items-center justify-between gap-3">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">Current plan · Free</span>
              <HugeiconsIcon icon={SparklesIcon} aria-hidden="true" className="size-5 shrink-0 sm:size-6" />
            </div>
            <div className="relative grid gap-1.5">
              <h2 id="plan-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Spendwise Free</h2>
              <p className="text-sm text-white/90">Track expenses, plan budgets, and review your spending.</p>
            </div>
          </section>

          <section aria-label="Accounts and cards" className={card}>
            <div className={cardTopClass}>
              <CardHeading icon={CreditCardIcon}>Accounts &amp; cards</CardHeading>
              <span className="shrink-0 text-xs font-medium text-slate-600">Sample accounts</span>
            </div>
            <ul className="divide-y divide-slate-200">
              {sampleAccounts.map(({ name, detail, icon, status }) => (
                <li key={name} className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                  <HugeiconsIcon icon={icon} aria-hidden="true" className="size-5 shrink-0 text-slate-600 sm:size-6" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{name}</p>
                    <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">{detail}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-xs leading-tight font-semibold sm:px-2.5 ${status === "Connected" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                    {status}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Notifications" className={card}>
            <CardHeading icon={Notification01Icon}>Notifications</CardHeading>
            <div className="divide-y divide-slate-200">
              <SettingSwitch label="Budget alerts" description={`Show alerts when a category reaches ${warningThreshold}% of its limit.`} checked={budget.nearLimitAlerts}
                onChange={(nearLimitAlerts) => updateBudgetSettings((current) => ({ ...current, preferences: { ...current.preferences, nearLimitAlerts } }))} />
              <SettingSwitch label="Subscription renewals" description="Save your preference for upcoming renewal reminders." checked={preferences.renewals}
                onChange={(checked) => changePreference("renewals", checked)} />
              <SettingSwitch label="Weekly insights" description="Save your preference for a weekly spending summary." checked={preferences.weeklyInsights}
                onChange={(checked) => changePreference("weeklyInsights", checked)} />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
