export const metadata = {
  title: "CMS Admin | Al Shaali Marine",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }) {
  return <>{children}</>;
}
