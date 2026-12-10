import NewsListingClient from "@/components/NewsListingClient";
import { getPublishedJournalArticles } from "@/lib/cms/journal";

export const revalidate = 60;

export const metadata = {
  title: "The Shipyard Journal | News & Dispatches | Al Shaali Marine",
  description:
    "Dispatches on new composite technologies, royal commissions, and international boat show debuts from Al Shaali Marine.",
  alternates: {
    canonical: "/news",
  },
  openGraph: {
    type: "website",
    siteName: "Al Shaali Marine",
    url: "/news",
    title: "The Shipyard Journal | Al Shaali Marine",
    description:
      "Dispatches on new composite technologies, royal commissions, and international boat show debuts from Al Shaali Marine.",
  },
};

export default async function NewsPage() {
  const articles = await getPublishedJournalArticles();
  return <NewsListingClient articles={articles} />;
}
