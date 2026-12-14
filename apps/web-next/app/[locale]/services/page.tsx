import { StudioPage, studioMetadata, type StudioPageProps } from "@/features/studio/StudioPage";

export function generateMetadata({ params }: StudioPageProps) {
  return studioMetadata(params, "services");
}

export default function Page({
  params,
  searchParams,
}: StudioPageProps & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <StudioPage params={params} page="services" searchParams={searchParams} />;
}
