import { seoConfig } from "@/config/seo";
import type { PageSEOConfig } from "@/types/seo.types";

type PageSEOProps = PageSEOConfig;

const siteUrl = (import.meta.env.VITE_SITE_URL ?? "").replace(/\/+$/, "");

export function PageSEO({
  title,
  description,
  path,
  keywords,
  image,
  noIndex = false,
}: PageSEOProps) {
  const canonicalUrl = siteUrl ? `${siteUrl}${path}` : undefined;

  const imageUrl = siteUrl && image ? new URL(image, siteUrl).href : undefined;

  const shouldNoIndex = noIndex || !siteUrl || !import.meta.env.PROD;

  return (
    <>
      <title>{title}</title>

      <meta name="description" content={description} />

      {keywords && <meta name="keywords" content={keywords.join(", ")} />}

      <meta
        name="robots"
        content={shouldNoIndex ? "noindex, nofollow" : "index, follow"}
      />

      {canonicalUrl && !noIndex && <link rel="canonical" href={canonicalUrl} />}

      <meta property="og:title" content={title} />

      <meta property="og:description" content={description} />

      <meta property="og:site_name" content={seoConfig.siteName} />

      <meta property="og:type" content={seoConfig.type} />

      <meta property="og:locale" content={seoConfig.locale} />

      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}

      {imageUrl && <meta property="og:image" content={imageUrl} />}

      <meta
        name="twitter:card"
        content={imageUrl ? "summary_large_image" : "summary"}
      />

      <meta name="twitter:title" content={title} />

      <meta name="twitter:description" content={description} />

      {imageUrl && <meta name="twitter:image" content={imageUrl} />}
    </>
  );
}
