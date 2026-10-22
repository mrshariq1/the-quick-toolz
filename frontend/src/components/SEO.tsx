import React, { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: string;
  ogImage?: string;
  canonicalUrl?: string;
}

const DEFAULT_TITLE = "The Quick Toolz - Free Online Tools";
const DEFAULT_DESC =
  "Free online tools: AI image generator, image enhancer, compressor, PDF merge, text utilities, converters, and calculators. 100% private in your browser.";

export const SEO: React.FC<SEOProps> = ({
  title,
  description = DEFAULT_DESC,
  ogTitle,
  ogDescription,
  ogType = "website",
  ogImage = "/logo.svg",
  canonicalUrl,
}) => {
  const fullTitle = title ? `${title} | The Quick Toolz` : DEFAULT_TITLE;
  const metaDesc = description || DEFAULT_DESC;

  useEffect(() => {
    // 1. Update document title
    document.title = fullTitle;

    // Helper to update or create meta tags
    const setMetaTag = (attr: "name" | "property", value: string, content: string) => {
      let element = document.querySelector(`meta[${attr}="${value}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, value);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    // 2. Standard SEO Meta
    setMetaTag("name", "description", metaDesc);

    // 3. OpenGraph Tags (Facebook, LinkedIn, Discord)
    setMetaTag("property", "og:title", ogTitle || fullTitle);
    setMetaTag("property", "og:description", ogDescription || metaDesc);
    setMetaTag("property", "og:type", ogType);
    if (ogImage) {
      setMetaTag("property", "og:image", ogImage);
    }

    // 4. Twitter Card Tags
    setMetaTag("name", "twitter:card", "summary_large_image");
    setMetaTag("name", "twitter:title", ogTitle || fullTitle);
    setMetaTag("name", "twitter:description", ogDescription || metaDesc);
    if (ogImage) {
      setMetaTag("name", "twitter:image", ogImage);
    }

    // 5. Canonical Link Tag
    const currentUrl = canonicalUrl || (typeof window !== "undefined" ? window.location.href : "");
    if (currentUrl) {
      setMetaTag("property", "og:url", currentUrl);
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.setAttribute("rel", "canonical");
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute("href", currentUrl);
    }
  }, [fullTitle, metaDesc, ogTitle, ogDescription, ogType, ogImage, canonicalUrl]);

  return null;
};

export default SEO;
