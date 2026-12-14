import { serializeJsonLd, type JsonLdNode } from "@/lib/structured-data";

/** Renders one or more schema.org blocks; the markup carries nothing the page does not. */
export function JsonLd({ data }: { data: JsonLdNode | readonly JsonLdNode[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
