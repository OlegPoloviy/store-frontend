"use client";
import { useTranslation } from "react-i18next";

import { FormEvent, useEffect, useRef, useState, useMemo } from "react";
import { defaultCountries } from "react-international-phone";
import Link from "@/components/StoreLink";
import { checkoutApi, CheckoutOrder, CheckoutQuote, PaymentInstruction, ShippingDetails } from "@/lib/api/checkout.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { currencies, isLocale } from "@/lib/i18n/config";
import { getCurrentUser } from "@/lib/auth";

const ORDER_KEY = "checkout_order_id";
const IDEMPOTENCY_KEY = "checkout_idempotency_key";
const MOCK_ORDER_KEY = "checkout_mock_order_id";
const initialDetails: ShippingDetails = {
  customerEmail: "", customerFirstName: "", customerLastName: "", customerPhone: "",
  shippingCountry: "", shippingAddress: "", shippingCity: "", shippingRegion: "", shippingPostalCode: "",
};

const codes = new Set(defaultCountries.map(country => country[1].toUpperCase()));

function countryCode(value: unknown): string {
  if (typeof value !== "string") return "";
  const country = value.trim();
  if (codes.has(country.toUpperCase())) return country.toUpperCase();
  const names: Record<string, string> = {
    germany: "DE", deutschland: "DE", ukraine: "UA", україна: "UA",
    poland: "PL", польща: "PL", france: "FR", франція: "FR",
    "united states": "US", usa: "US", "united kingdom": "GB", uk: "GB",
  };
  return names[country.toLowerCase()] ?? "";
}

function profileValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function amount(minor: number | undefined, currency: string, locale: string) {
  return typeof minor === "number" ? new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "code" }).format(minor / 100) : "—";
}

function submitHostedPayment(payment: PaymentInstruction) {
  const target = new URL(payment.action);
  if (target.protocol !== "https:" || payment.method.toUpperCase() !== "POST") throw new Error("Invalid payment destination");
  const form = document.createElement("form");
  form.method = "POST";
  form.action = target.toString();
  for (const [name, value] of Object.entries(payment.fields)) {
    for (const entry of Array.isArray(value) ? value : [value]) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = Array.isArray(value) && !name.endsWith("[]") ? `${name}[]` : name;
      input.value = String(entry);
      form.append(input);
    }
  }
  document.body.append(form);
  form.submit();
}

export function CheckoutCard({ itemCount, cartRevision, subtotalMinor }: { subtotalMinor: number; itemCount: number; cartRevision: string }) {
  const { t, i18n } = useTranslation();
  const market = isLocale(i18n.language) ? i18n.language : "en";
  const [legalAccepted, setLegalAccepted] = useState(false);
  const countries = useMemo(() => {
    const names = new Intl.DisplayNames(market, { type: "region" });
    const collator = new Intl.Collator(market);
    return Array.from(codes, code => ({ code, name: names.of(code) ?? code }))
      .sort((a, b) => collator.compare(a.name, b.name));
  }, [market]);
  const [details, setDetails] = useState<ShippingDetails>(initialDetails);
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [doorCheck, setDoorCheck] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [editAllDetails, setEditAllDetails] = useState(false);
  const editedFields = useRef(new Set<keyof ShippingDetails>());

  useEffect(() => {
    let active = true;
    getCurrentUser().then((user) => {
      if (!active || !user) return;
      const metadata = user.user_metadata ?? {};
      const saved: Partial<ShippingDetails> = {
        customerEmail: profileValue(user.email),
        customerFirstName: profileValue(metadata.firstName),
        customerLastName: profileValue(metadata.lastName),
        customerPhone: profileValue(metadata.phone),
        shippingCountry: countryCode(metadata.country),
        shippingAddress: profileValue(metadata.address),
        shippingCity: profileValue(metadata.city),
        shippingRegion: profileValue(metadata.region),
        shippingPostalCode: profileValue(metadata.postalCode),
      };
      setDetails((current) => {
        const next = { ...current };
        for (const key of Object.keys(saved) as (keyof ShippingDetails)[]) {
          if (!editedFields.current.has(key) && saved[key]) next[key] = saved[key];
        }
        return next;
      });
    }).catch(() => undefined).finally(() => { if (active) setProfileLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const id = window.sessionStorage.getItem(ORDER_KEY);
    if (id) checkoutApi.order(id).then((result) => {
      if (window.sessionStorage.getItem(MOCK_ORDER_KEY) === id && !result.payment) {
        result.payment = { provider: "mock", action: "", method: "POST", fields: {} };
      }
      setOrder(result);
    }).catch(() => window.sessionStorage.removeItem(ORDER_KEY));
  }, []);

  useEffect(() => {
    if (!itemCount || order || profileLoading || !codes.has(details.shippingCountry)) {
      setQuote(null);
      return;
    }
    let active = true;
    setQuote(null);
    checkoutApi.quote(details.shippingCountry).then((result) => {
      if (result.currency !== currencies[market] || result.totalMinor !== subtotalMinor + (result.shippingMinor ?? 0) || result.totalMinor % 100 !== 0) {
        throw new Error("Inconsistent checkout total");
      }
      if (active) { setQuote(result); setError(""); }
    }).catch(() => { if (active) { setQuote(null); setError("Could not calculate the order total. Please try again."); } });
    return () => { active = false; };
  }, [details.shippingCountry, itemCount, cartRevision, order, profileLoading, market, subtotalMinor]);

  useEffect(() => {
    if (!order?.orderId || order.status === "PAID" || order.status === "FAILED") return;
    const timer = window.setInterval(() => {
      checkoutApi.order(order.orderId).then((result) => setOrder((previous) => ({ ...previous, ...result, payment: result.payment ?? previous?.payment }))).catch(() => undefined);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [order?.orderId, order?.status]);

  function pay(current: CheckoutOrder) {
    try {
      const payment = current.payment;
      if (!payment || !current.currency || payment.fields.currency !== current.currency ||
          Math.round(Number(payment.fields.amount) * 100) !== current.totalMinor) {
        throw new Error("Payment mismatch");
      }
      submitHostedPayment(payment);
    } catch {
      setError("Unable to process the order. Please try again.");
    }
  }

  function updateField(key: keyof ShippingDetails, value: string) {
    editedFields.current.add(key);
    if (key === "shippingCountry") setQuote(null);
    setDetails(previous => ({ ...previous, [key]: value }));
  }

  async function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!legalAccepted || !doorCheck || !quote?.paymentAvailable || profileLoading || fields.some(({ key }) => !details[key].trim()) || !codes.has(details.shippingCountry)) return;
    setBusy(true); setError("");
    const key = window.sessionStorage.getItem(IDEMPOTENCY_KEY) ?? crypto.randomUUID();
    window.sessionStorage.setItem(IDEMPOTENCY_KEY, key);
    try {
      const result = await checkoutApi.create({ ...details, legalAccepted }, key);
      window.sessionStorage.setItem(ORDER_KEY, result.orderId);
      if (result.payment?.provider === "mock") window.sessionStorage.setItem(MOCK_ORDER_KEY, result.orderId);
      window.sessionStorage.removeItem(IDEMPOTENCY_KEY);
      setOrder(result);
    } catch { setError("Unable to process the order. Please try again."); }
    finally { setBusy(false); }
  }

  async function mockPayment(outcome: "approved" | "declined") {
    if (!order) return;
    setBusy(true); setError("");
    try {
      await checkoutApi.mockPayment(order.orderId, outcome);
      const result = await checkoutApi.order(order.orderId);
      setOrder((previous) => ({ ...previous, ...result, payment: result.payment ?? previous?.payment }));
    } catch { setError("Unable to process the order. Please try again."); }
    finally { setBusy(false); }
  }

  async function retry() {
    if (!order) return;
    setBusy(true); setError("");
    try {
      const attempt = await checkoutApi.retry(order.orderId);
      setOrder({ ...order, ...attempt, orderId: order.orderId, status: "PENDING", payment: attempt.payment ?? order.payment });
    }
    catch { setError("Unable to process the order. Please try again."); }
    finally { setBusy(false); }
  }

  const currency = order?.currency ?? currencies[market];
  const productsMinor = quote?.itemsTotalMinor ?? (typeof quote?.totalMinor === "number" && typeof quote?.shippingMinor === "number" ? quote.totalMinor - quote.shippingMinor : undefined);
  const fields: { key: keyof ShippingDetails; label: string; type?: string }[] = [
    { key: "customerEmail", label: "Email", type: "email" },
    { key: "customerFirstName", label: "First name" },
    { key: "customerLastName", label: "Last name" },
    { key: "customerPhone", label: "Phone", type: "tel" },
    { key: "shippingCountry", label: "Country" },
    { key: "shippingAddress", label: "Street address" },
    { key: "shippingCity", label: "City" },
    { key: "shippingRegion", label: "Region" },
    { key: "shippingPostalCode", label: "Postal code" },
  ];
  const missingFields = fields.filter(({ key }) => !details[key].trim());
  const visibleFields = editAllDetails ? fields : fields.filter(({ key }) => !details[key].trim() || editedFields.current.has(key));

  return <Card className="h-fit rounded-[28px] border border-white/70 bg-white/85 shadow-lg">
    <CardHeader><CardTitle className="text-2xl">{t("Checkout")}</CardTitle></CardHeader>
    <CardContent className="space-y-5">
      {order ? <div className="space-y-4" aria-live="polite">
        <p>{t("Order")}{" "}<strong>{order.orderId}</strong></p>
        <p>{t("Total")} {amount(order.totalMinor, currency, market)}</p>
        <p>{t("Status:")}{" "}<strong>{t(order.status ?? "PENDING")}</strong></p>
        {order.status === "PAID" ? <><p className="text-green-700">{t("Payment confirmed. Thank you for your order.")}</p><Button variant="outline" onClick={() => { window.sessionStorage.removeItem(ORDER_KEY); window.sessionStorage.removeItem(MOCK_ORDER_KEY); setLegalAccepted(false); setDoorCheck(false); setOrder(null); }}>{t("Start a new order")}</Button></> : null}
        {order.status === "FAILED" ? <><p className="text-red-700">{t("Payment failed.")}</p><Button onClick={retry} disabled={busy}>{t("Retry payment")}</Button></> : null}
        {order.status !== "PAID" && order.status !== "FAILED" && order.payment?.provider === "mock" ? <div className="flex flex-wrap gap-2">
          <Button onClick={() => mockPayment("approved")} disabled={busy}>{t("Approve mock payment")}</Button>
          <Button variant="outline" onClick={() => mockPayment("declined")} disabled={busy}>{t("Decline mock payment")}</Button>
        </div> : null}
        {order.status !== "PAID" && order.status !== "FAILED" && order.payment && order.payment.provider !== "mock" ?
          <Button onClick={() => pay(order)}>{t("Go to secure payment")}</Button> : null}
        <p className="text-xs text-stone-500">{t("Payment status is confirmed by the server. This page refreshes it automatically.")}</p>
      </div> : itemCount === 0 ? <><p>{t("Your cart is empty.")}</p><Button asChild><Link href="/products">{t("Browse products")}</Link></Button></> :
      <form onSubmit={createOrder} className="space-y-4">
        <div className="space-y-2 rounded-2xl bg-stone-100 p-4 text-sm">
          <div className="flex justify-between"><span>{t("Products")}</span><strong>{amount(productsMinor ?? subtotalMinor, currency, i18n.language)}</strong></div>
          <div className="flex justify-between"><span>{t("Shipping")}</span><strong>{amount(quote?.shippingMinor ?? 0, currency, i18n.language)}</strong></div>
          <div className="flex justify-between border-t border-stone-300 pt-2"><span>{t("Total")}</span><strong>{amount(quote?.totalMinor ?? subtotalMinor, currency, i18n.language)}</strong></div>
          <p className="text-xs leading-5 text-stone-700">{t("International shipments use DDU/DAP. The buyer pays any import duties and taxes.")}</p>
        </div>
        <p className="text-xs text-stone-500">{t("Current prices and shipping are calculated by the server.")}</p>
        {profileLoading ? <p className="text-sm text-stone-500">{t("Loading saved details…")}</p> : <>
          <div className="rounded-2xl border border-stone-200 p-4 text-sm text-stone-700">
            <div className="flex items-center justify-between gap-3">
              <strong>{t("Contact and delivery details")}</strong>
              <button type="button" className="text-sm underline" onClick={() => setEditAllDetails((value) => !value)}>{editAllDetails ? t("Show only missing") : t("Edit details")}</button>
            </div>
            <p className="mt-2 break-words">{[details.customerFirstName, details.customerLastName].filter(Boolean).join(" ") || t("Name needed")} · {details.customerEmail || t("Email needed")}</p>
            <p className="break-words">{details.customerPhone || t("Phone needed")}</p>
            <p className="break-words">{[details.shippingAddress, details.shippingCity, details.shippingRegion, details.shippingPostalCode, countries.find(country => country.code === details.shippingCountry)?.name].filter(Boolean).join(", ") || t("Address needed")}</p>
          </div>
          {missingFields.length > 0 && !editAllDetails ? <p className="text-sm text-stone-600">{t("Please add the missing details below.")}</p> : null}
        </>}
        {!profileLoading && visibleFields.map(({ key, label, type }) => <label key={key} className="block text-sm text-stone-700">{t(label)}
          {key === "shippingCountry" ? (
            <select required autoComplete="shipping country" className="mt-1 w-full rounded-lg border border-stone-300 bg-white p-2"
              value={details[key]} onChange={event => updateField(key, event.target.value)}>
              <option value="">{t("Select a country")}</option>
              {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
            </select>
          ) : (
            <input className="mt-1 w-full rounded-lg border border-stone-300 bg-white p-2" required type={type ?? "text"}
              value={details[key]} onChange={event => updateField(key, event.target.value)} />
          )}
        </label>)}
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={doorCheck} onChange={(event) => setDoorCheck(event.target.checked)} />{t("I checked that my furniture fits through my doors and passageways.")}</label>
        {quote && !quote.paymentAvailable && <p role="status">{t("Online payments are currently unavailable.")} <Link href="/contact" className="underline">{t("Contact Us")}</Link></p>}
        <div className="flex items-start gap-2 text-sm leading-5">
          <input id="legal-consent" type="checkbox" required className="mt-1 shrink-0"
            checked={legalAccepted} onChange={event => setLegalAccepted(event.target.checked)} />
          <label htmlFor="legal-consent">
            {t("I agree to the")}{" "}
            <Link href="/terms" target="_blank" rel="noopener noreferrer" className="underline">{t("Terms of Service")}</Link>
            {" "}{t("and")}{" "}
            <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">{t("Privacy Policy (agreement)", { defaultValue: "Privacy Policy" })}</Link>.
          </label>
        </div>
        <Button className="w-full" type="submit" disabled={!legalAccepted || !doorCheck || !quote?.paymentAvailable || busy || profileLoading || missingFields.length > 0 || !codes.has(details.shippingCountry)}>{t("Create order")}</Button>
      </form>}
      {error ? <p role="alert" className="text-sm text-red-700">{t(error)}</p> : null}
    </CardContent>
  </Card>;
}
