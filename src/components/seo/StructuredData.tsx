import { buildStructuredData } from "@/lib/structured-data";

// Escapes "<" so no string in the data can close the <script> tag early
// (as recommended in node_modules/next/dist/docs/app/guides/json-ld.md).
const StructuredData = () => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(buildStructuredData()).replace(/</g, "\\u003c"),
    }}
  />
);

export default StructuredData;
