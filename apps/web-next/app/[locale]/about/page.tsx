import { StudioPage, studioMetadata, type StudioPageProps } from "@/features/studio/StudioPage";

/** The storyboard chapters come from the dashboard, so the page reads them on each request. */
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: StudioPageProps) {
  return studioMetadata(params, "about");
}

export default function Page({ params }: StudioPageProps) {
  return <StudioPage params={params} page="about" />;
}
