"use client";
import {
  LayoutDashboard,
  Heart,
  Menu,
  Mountain,
  Search,
  ShoppingCart,
  User,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "@/components/StoreLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { getBrowserSession, supabase } from "@/lib/supabase.client";
import { isAdminByToken } from "@/lib/util/isAdmin";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { cartApi } from "@/lib/api/cart.api";
import { localizePath, withoutLocale } from "@/lib/i18n/config";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";

interface NavbarProps {
  supportDrawerOpen?: boolean;
  children: React.ReactNode;
}

export function Navbar({ supportDrawerOpen = false, children }: NavbarProps) {
  const { t, i18n } = useTranslation();
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartCurrency, setCartCurrency] = useState("USD");
  const router = useRouter();
  const pathname = usePathname();
  const isHomePage = withoutLocale(pathname) === "/";

  useEffect(() => {
    const loadUser = async () => {
      try {
        const session = await getBrowserSession();
        setUser(session?.user ?? null);
        setIsAdmin(isAdminByToken(session?.access_token));
      } catch (error) {
        console.error("Error loading session:", error);
      }
    };

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsAdmin(isAdminByToken(session?.access_token));
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCartSummary = async () => {
      try {
        const cart = await cartApi.getCart();
        if (!isMounted) return;

        const count = cart.items.reduce(
          (sum, item) => sum + (item.quantity ?? 1),
          0
        );
        const currency = cart.items.find((item) => item.currency)?.currency;

        setCartCount(count);
        setCartTotal(cart.total);
        setCartCurrency(currency ?? "USD");
      } catch (error) {
        console.error("Error fetching cart summary:", error);
        if (!isMounted) return;
        setCartCount(0);
        setCartTotal(0);
      }
    };

    loadCartSummary();

    window.addEventListener("cart:updated", loadCartSummary);
    return () => {
      isMounted = false;
      window.removeEventListener("cart:updated", loadCartSummary);
    };
  }, []);

  const formattedCartTotal = `${cartTotal.toLocaleString(i18n.language)} ${cartCurrency}`;

  return (
    <>
    <nav
      className={`fixed z-40 w-full overflow-visible transition-all duration-300 ${
        isHomePage
          ? "border-b-0 bg-transparent pt-3 sm:pt-4 lg:pt-5"
          : "border-b border-gray-200 bg-white"
      } ${supportDrawerOpen ? "lg:w-[calc(100%_-_520px)]" : ""}`}
    >
      <div className={`mx-auto min-w-0 px-4 sm:px-6 lg:px-8 ${isHomePage ? "max-w-[1760px]" : ""}`}>
        <div
          className={`flex min-w-0 items-center justify-between ${
            isHomePage
              ? "min-h-[88px] rounded-[30px] border border-white/70 bg-[#f7f4ef]/92 px-2 py-4 shadow-[0_10px_28px_rgba(70,61,50,0.06)] ring-1 ring-stone-200/35 backdrop-blur md:px-5"
              : "h-20"
          } gap-2 md:gap-4`}
        >
          {/* Logo Section */}
          <Link href="/" aria-label="Carpathians Furniture" className="min-w-0 shrink-0 group">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Mountain className="h-8 w-8 text-gray-700 group-hover:text-gray-600 transition-colors duration-300" />
                <div
                  className={`absolute -inset-1 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-20 ${
                    isHomePage ? "bg-stone-200" : "bg-gray-100"
                  }`}
                ></div>
              </div>
              <div className="hidden min-[480px]:block">
                <span className="block text-xl sm:text-2xl font-bold text-gray-800 leading-tight">
                  Carpathians
                </span>
                <span className="block text-sm font-semibold text-gray-600 -mt-1">
                  FURNITURE
                </span>
              </div>
            </div>
            <p
              className={`hidden min-[2200px]:block max-w-72 text-xs mt-1 ${
                isHomePage ? "text-stone-500" : "text-gray-500"
              }`}
            >{t("Handcrafted excellence • Custom designs • Sustainable materials")}</p>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden min-w-0 flex-1 items-center justify-center gap-4 text-sm xl:flex">
            <Link
              href="/products"
              className="relative whitespace-nowrap text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 group"
            >{t("Products")}<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
            </Link>
            <Link
              href="/categories"
              className="relative whitespace-nowrap text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 group"
            >{t("Categories")}<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
            </Link>
            <Link
              href="/#custom-orders"
              className="relative whitespace-nowrap text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 group"
            >{t("Custom Orders")}<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
            </Link>
            <Link
              href="/about"
              className="relative whitespace-nowrap text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 group"
            >{t("About")}<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-800 group-hover:w-full transition-all duration-300"></span>
            </Link>
            {isAdmin && (
              <Link
                href="/dashboard"
                className="relative flex shrink-0 items-center gap-1 whitespace-nowrap text-emerald-700 hover:text-emerald-900 font-medium transition-colors duration-200 group"
              >
                <LayoutDashboard size={18} />
                <span className="min-[1800px]:hidden">{t("Admin")}</span>
                <span className="hidden min-[1800px]:inline">{t("Admin Dashboard")}</span>
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-emerald-800 group-hover:w-full transition-all duration-300"></span>
              </Link>
            )}
          </div>

          {/* Right Side Actions */}
          <div
            className={`flex shrink-0 items-center gap-1 md:gap-2 ${
              supportDrawerOpen ? "lg:hidden" : ""
            }`}
          >
            <LanguageSwitcher className="hidden md:inline-flex" />
            <ThemeToggle className="hidden md:inline-flex" />
            {/* Enhanced Search */}
            <div
              className={`relative transition-all duration-300 ${
                isSearchFocused ? "w-60" : "w-44"
              } hidden min-[1800px]:block`}
            >
              <form action={localizePath("/products", i18n.language)} role="search" className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400"
                />
                <Input
                  type="search" name="q" aria-label={t("Search furniture...")}
                  placeholder={t("Search furniture...")}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className={`pl-10 border-stone-200 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 text-sm ${
                    isHomePage ? "bg-white" : "bg-stone-50"
                  }`}
                />
              </form>
            </div>

            {/* Account */}
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                className={`flex items-center space-x-2 px-2 py-2 rounded-lg transition-colors duration-200 group ${
                  isHomePage ? "hover:bg-white/80" : "hover:bg-stone-50"
                }`}
                onClick={() => router.push(localizePath("/user/profile", i18n.language))}
              >
                <User
                  size={20}
                  className="text-stone-600 group-hover:text-emerald-700 transition-colors duration-200"
                />
                <span className="text-sm font-medium text-stone-700 group-hover:text-emerald-700 transition-colors duration-200 hidden min-[1800px]:inline max-w-24 truncate">
                  {user.user_metadata?.firstName}
                </span>
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className={`flex items-center space-x-2 px-2 py-2 rounded-lg transition-colors duration-200 group ${
                  isHomePage ? "hover:bg-white/80" : "hover:bg-stone-50"
                }`}
                onClick={() => router.push(localizePath("/register", i18n.language))}
              >
                <User
                  size={20}
                  className="text-stone-600 group-hover:text-emerald-700 transition-colors duration-200"
                />
                <span className="text-sm font-medium text-stone-700 group-hover:text-emerald-700 transition-colors duration-200 hidden min-[1800px]:inline">{t("Account")}</span>
              </Button>
            )}

            {/* Cart */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(localizePath("/cart", i18n.language))}
              className={`relative flex items-center space-x-2 px-2 py-2 rounded-lg transition-colors duration-200 group ${
                isHomePage ? "hover:bg-white/80" : "hover:bg-stone-50"
              }`}
            >
              <div className="relative">
                <ShoppingCart
                  size={20}
                  className="text-stone-600 group-hover:text-emerald-700 transition-colors duration-200"
                />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-red-600 px-1 text-xs font-bold text-white shadow-md">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </div>
              <div className="hidden min-[2100px]:block">
                <span className="text-sm font-medium text-stone-700 group-hover:text-emerald-700 transition-colors duration-200">{t("Cart")}</span>
                <div className="text-xs text-stone-500">
                  {cartCount > 0 ? formattedCartTotal : t("Empty")}
                </div>
              </div>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className={`relative flex items-center space-x-2 px-2 py-2 rounded-lg transition-colors duration-200 group ${
                isHomePage ? "hover:bg-white/80" : "hover:bg-stone-50"
              }`}
              onClick={() => router.push(localizePath("/products/favorites", i18n.language))}
            >
              <div className="relative">
                <Heart
                  size={20}
                  className="text-stone-600 group-hover:text-emerald-700 transition-colors duration-200"
                />
              </div>
              <div className="hidden min-[2100px]:block">
                <span className="text-sm font-medium text-stone-700 group-hover:text-emerald-700 transition-colors duration-200">{t("Favorites")}</span>
              </div>
            </Button>

            {children}
            {/* Mobile menu button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`xl:hidden p-2 rounded-lg transition-colors duration-200 ${
                    isHomePage ? "hover:bg-white/80" : "hover:bg-stone-50"
                  }`}
                >
                  <Menu size={24} className="text-stone-600" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] max-w-full overflow-y-auto px-4 pt-7 sm:w-[400px]">
                <div className="py-6">
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">{t("Menu")}</h2>
                    <div className="flex flex-col gap-2 border-t border-stone-200 pt-4">
                      <Link href="/products">
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-left px-4 py-2 text-stone-700 hover:text-emerald-700 hover:bg-stone-50 rounded-lg transition-colors duration-200 font-medium"
                        >{t("Shop")}</Button>
                      </Link>
                      <Link href="/categories">
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-left px-4 py-2 text-stone-700 hover:text-emerald-700 hover:bg-stone-50 rounded-lg transition-colors duration-200 font-medium"
                        >{t("Categories")}</Button>
                      </Link>
                      <Link href="/#custom-orders">
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-left px-4 py-2 text-stone-700 hover:text-emerald-700 hover:bg-stone-50 rounded-lg transition-colors duration-200 font-medium"
                        >{t("Custom Orders")}</Button>
                      </Link>
                      <Link href="/about">
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-left px-4 py-2 text-stone-700 hover:text-emerald-700 hover:bg-stone-50 rounded-lg transition-colors duration-200 font-medium"
                        >{t("About")}</Button>
                      </Link>
                      {isAdmin && (
                        <Link href="/dashboard">
                          <Button
                            variant="ghost"
                            className="w-full justify-start text-left px-4 py-2 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-lg transition-colors duration-200 font-medium flex items-center"
                          >
                            <LayoutDashboard size={20} className="mr-2" />{t("Admin Dashboard")}</Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Mobile Search */}
                  <div className="mb-6">
                    <form action={localizePath("/products", i18n.language)} role="search" className="relative">
                      <Search
                        size={18}
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400"
                      />
                      <Input
                        type="search" name="q" aria-label={t("Search furniture...")}
                        placeholder={t("Search furniture...")}
                        className="pl-10 bg-stone-50 border-stone-200 focus:ring-emerald-500 focus:border-transparent text-sm"
                      />
                    </form>
                  </div>

                  {/* Mobile Account & Cart */}
                  <div className="space-y-2">
                    <LanguageSwitcher fullWidth />
                    <ThemeToggle fullWidth className="mt-3" />
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-left px-4 py-2 text-stone-700 hover:text-emerald-700 hover:bg-stone-50 rounded-lg transition-colors duration-200 font-medium"
                    >
                      <User size={20} className="mr-2 text-stone-600" />{t("Account")}</Button>
                    <Button
                      variant="ghost"
                      onClick={() => router.push(localizePath("/cart", i18n.language))}
                      className="w-full justify-start text-left px-4 py-2 text-stone-700 hover:text-emerald-700 hover:bg-stone-50 rounded-lg transition-colors duration-200 font-medium"
                    >
                      <ShoppingCart size={20} className="mr-2 text-stone-600" />
                      {t("Cart")} ({cartCount}) -{" "}
                      {cartCount > 0 ? formattedCartTotal : t("Empty")}
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Search (visible when menu is closed) */}
        <div className={`sm:hidden ${isHomePage ? "pt-3" : "pb-4"}`}>
          <form action={localizePath("/products", i18n.language)} role="search" className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400"
            />
            <Input
              type="search" name="q" aria-label={t("Search furniture...")}
              placeholder={t("Search furniture...")}
              className={`pl-10 border-stone-200 focus:ring-emerald-500 focus:border-transparent text-sm ${
                isHomePage ? "bg-white" : "bg-stone-50"
              }`}
            />
          </form>
        </div>
      </div>
    </nav>
    <div aria-hidden="true" className="h-12 sm:hidden" />
    </>
  );
}
