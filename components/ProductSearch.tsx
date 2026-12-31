"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { localizePath, type Locale } from "@/lib/i18n/config";
import { searchProducts } from "@/lib/productSearch";
import { Button } from "./ui/button";

type Suggestion = {
  href: string;
  title: string;
  image?: string;
  price: string;
  fields: string[];
};

export function ProductSearch({ items, locale }: { items: Suggestion[]; locale: Locale }) {
  const { t } = useTranslation();
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const visible = open && !!query.trim();
  const results = visible ? searchProducts(items, query).slice(0, 5) : [];
  const selected = results[active];
  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  return (
    <form action={localizePath("/products", locale)} role="search"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      className="relative flex items-center gap-2 rounded-2xl border border-border bg-card p-2.5 sm:p-3">
      <Search aria-hidden="true" className="ml-2 size-5 shrink-0 text-muted-foreground" />
      <input type="search" name="q" autoComplete="off" role="combobox" aria-autocomplete="list"
        aria-expanded={visible} aria-controls={visible ? id : undefined}
        aria-activedescendant={selected ? id + active : undefined}
        aria-label={t("Search furniture...")} placeholder={t("Search furniture...")}
        value={query}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={event => {
          setQuery(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape" && visible) {
            event.preventDefault();
            close();
          } else if (event.key === "Enter" && selected) {
            event.preventDefault();
            close();
            router.push(localizePath(selected.href, locale));
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (!query.trim()) return;
            event.preventDefault();
            setOpen(true);
            if (!results.length) return;
            const next = event.key === "ArrowDown" ? (active + 1) % results.length
              : active <= 0 ? results.length - 1 : active - 1;
            setActive(next);
            document.getElementById(id + next)?.scrollIntoView({ block: "nearest" });
          }
        }}
        className="h-10 min-w-0 flex-1 rounded-lg bg-transparent px-2 text-sm outline-ring focus-visible:outline-2" />
      <Button type="submit" className="rounded-xl">{t("Search")}</Button>
      {visible && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 max-h-[50dvh] overflow-y-auto rounded-2xl border border-border bg-card p-2 text-sm text-card-foreground shadow-xl">
          <div id={id} role="listbox" aria-label={t("Products")}>
            {results.map((item, index) => (
              <Link key={item.href} href={localizePath(item.href, locale)} prefetch={false}
                id={id + index} role="option" aria-selected={active === index} tabIndex={-1}
                onMouseDown={event => event.preventDefault()} onClick={close}
                className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted aria-selected:bg-muted">
                {item.image && <Image src={item.image} width={52} height={52} alt="" className="size-13 shrink-0 rounded-lg object-cover" />}
                <span className="line-clamp-2 min-w-0 flex-1 font-medium [overflow-wrap:anywhere]">{item.title}</span>
                <span className="shrink-0 text-xs tabular-nums sm:text-sm">{item.price}</span>
              </Link>
            ))}
          </div>
          {!results.length && <p role="status" className="p-3 text-muted-foreground">{t("No products match this search.")}</p>}
        </div>
      )}
    </form>
  );
}
