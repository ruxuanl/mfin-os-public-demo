import { notFound } from "next/navigation";
import { SectionView } from "@/components/sections";
import { navigation } from "@/lib/navigation";

export function generateStaticParams() {
  return navigation.filter(({ route }) => route).map(({ route }) => ({ section: route }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return { title: navigation.find(({ route }) => route === section)?.en ?? "Page unavailable" };
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const entry = navigation.find(({ route }) => route === section && route);
  if (!entry) notFound();
  return <SectionView section={entry.route} />;
}
