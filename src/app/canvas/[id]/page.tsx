import { MosaicStudio } from "@/components/studio/mosaic-studio";

export default async function CanvasPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ question?: string }> }) {
  const { id } = await params;
  const { question } = await searchParams;
  return <MosaicStudio title={id === "new" ? "Untitled Mosaic" : "Your Mosaic"} question={question || "What should I explore?"} />;
}
