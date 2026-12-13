import { StudioPage, studioMetadata, type StudioPageProps } from "@/features/studio/StudioPage";

export function generateMetadata({ params }: StudioPageProps) {
  return studioMetadata(params, "contact");
}

export default function Page({ params }: StudioPageProps) {
  return <StudioPage params={params} page="contact" />;
}
