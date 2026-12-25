export function pageMeta(title: string, description: string) {
  return [
    { title: `${title} | Tarjamha` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | Tarjamha` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
