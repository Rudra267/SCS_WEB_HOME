import { notFound } from "next/navigation";
import Home2InnerPage from "../../../components/Home2/Home2InnerPage";
import { home2InnerPages } from "../../../components/Home2/home2InnerPagesData";
import "../home2.css";

export function generateStaticParams() {
  return Object.keys(home2InnerPages).map((slug) => ({ slug }));
}

export default async function Home2InnerRoute({ params }) {
  const { slug } = await params;
  const page = home2InnerPages[slug];

  if (!page) {
    notFound();
  }

  return <Home2InnerPage slug={slug} />;
}
