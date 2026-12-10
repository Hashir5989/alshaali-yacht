"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  FileText,
  Image as ImageIcon,
  Menu as MenuIcon,
  Sliders,
  Globe,
  Newspaper,
  MessageSquareQuote,
  Users,
  History,
  Eye,
  LogOut,
  ExternalLink,
  Shield,
  X,
  Compass,
  Inbox,
} from "lucide-react";

function userHasPerm(user, perm) {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return Array.isArray(user.permissions) && user.permissions.includes(perm);
}

export default function AdminShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      active: pathname === "/admin",
      visible: userHasPerm(user, "dashboard.view"),
    },
    {
      label: "Homepage CMS",
      href: "/admin/homepage",
      icon: Home,
      active: pathname.startsWith("/admin/homepage"),
      visible: userHasPerm(user, "pages.read"),
    },
    {
      label: "Pages",
      href: "/admin/pages",
      icon: FileText,
      active: pathname.startsWith("/admin/pages"),
      visible: userHasPerm(user, "pages.read"),
    },
    {
      label: "Yachts",
      href: "/admin/yachts",
      icon: Compass,
      active: pathname.startsWith("/admin/yachts"),
      visible: userHasPerm(user, "pages.read"),
    },
    {
      label: "Enquiries",
      href: "/admin/enquiries",
      icon: Inbox,
      active: pathname.startsWith("/admin/enquiries"),
      visible: userHasPerm(user, "pages.read"),
    },
    {
      label: "Media Library",
      href: "/admin/media",
      icon: ImageIcon,
      active: pathname.startsWith("/admin/media"),
      visible: userHasPerm(user, "media.read"),
    },
    {
      label: "Navigation",
      href: "/admin/navigation",
      icon: MenuIcon,
      active: pathname.startsWith("/admin/navigation"),
      visible: userHasPerm(user, "navigation.manage"),
    },
    {
      label: "Site Settings",
      href: "/admin/settings",
      icon: Sliders,
      active: pathname.startsWith("/admin/settings"),
      visible: userHasPerm(user, "settings.manage"),
    },
    {
      label: "SEO",
      href: "/admin/seo",
      icon: Globe,
      active: pathname.startsWith("/admin/seo"),
      visible: userHasPerm(user, "seo.manage"),
    },
    {
      label: "Journal",
      href: "/admin/journal",
      icon: Newspaper,
      active: pathname.startsWith("/admin/journal"),
      visible: userHasPerm(user, "journal.manage"),
    },
    {
      label: "Testimonials",
      href: "/admin/testimonials",
      icon: MessageSquareQuote,
      active: pathname.startsWith("/admin/testimonials"),
      visible: userHasPerm(user, "testimonials.manage"),
    },
    {
      label: "Users & Roles",
      href: "/admin/users",
      icon: Users,
      active: pathname.startsWith("/admin/users"),
      visible: userHasPerm(user, "users.manage"),
    },
    {
      label: "Revisions",
      href: "/admin/revisions",
      icon: History,
      active: pathname.startsWith("/admin/revisions"),
      visible: userHasPerm(user, "pages.read"),
    },
  ].filter((item) => item.visible);

  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#202020] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-white border-b border-[#E5E5E5] px-4 py-3 flex items-center justify-between">
        <div>
          <span className="text-[10px] tracking-[0.24em] uppercase text-[#777777] block">
            Al Shaali Marine
          </span>
          <span className="text-sm font-medium text-[#202020]">CMS Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          className="p-2 border border-[#E5E5E5] text-[#202020]"
        >
          {mobileNavOpen ? <X className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? "block" : "hidden"
        } lg:flex lg:flex-col lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#E5E5E5] flex-shrink-0 justify-between`}
      >
        <div>
          <div className="hidden lg:block px-6 py-6 border-b border-[#E5E5E5]">
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#777777] font-medium">
              Al Shaali Marine
            </p>
            <h2 className="text-lg font-light text-[#202020] mt-1">
              CMS Portal
            </h2>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs tracking-wider uppercase transition-colors ${
                    item.active
                      ? "bg-[#202020] text-white font-medium"
                      : "text-[#777777] hover:bg-[#F4F4F2] hover:text-[#202020]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {userHasPerm(user, "pages.read") && (
              <Link
                href="/admin/preview/homepage"
                target="_blank"
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs tracking-wider uppercase text-[#777777] hover:bg-[#F4F4F2] hover:text-[#202020] border-t border-[#E5E5E5] mt-3 pt-3"
              >
                <span className="flex items-center gap-3">
                  <Eye className="w-4 h-4" />
                  <span>Draft Preview</span>
                </span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E5E5E5] space-y-3">
          <div className="p-3 bg-[#F4F4F2] border border-[#E5E5E5]">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#777777] font-medium">
              <Shield className="w-3 h-3 text-[#202020]" />
              <span>{user.role}</span>
            </div>
            <p className="text-xs font-medium text-[#202020] mt-1 truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-[#777777] truncate">{user.email}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-[#E5E5E5] text-[11px] uppercase tracking-wider text-[#202020] hover:bg-[#F4F4F2] transition-colors"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-[#E5E5E5] text-[11px] uppercase tracking-wider text-[#202020] hover:bg-[#202020] hover:text-white transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{loggingOut ? "..." : "Logout"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E5E5E5] px-6 lg:px-10 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777]">
              Custom Website CMS
            </p>
            <p className="text-sm text-[#202020] font-medium">
              Al Shaali Marine Content Administration
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 bg-[#F4F4F2] border border-[#E5E5E5] text-[#202020]">
            {user.role}
          </span>
        </header>

        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
