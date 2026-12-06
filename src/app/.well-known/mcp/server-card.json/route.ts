import { absoluteSiteUrl, siteEmail, siteName } from "@/config/site";

export const dynamic = "force-static";

export function GET() {
  const card = {
    $schema: "https://modelcontextprotocol.io/schemas/server-card/v1",
    name: "amac-group-catalog",
    title: siteName,
    version: "1.0.0",
    description:
      "Public product catalog, export inquiry endpoints, and structured Markdown/llms.txt resources for AMAC Group (Akromax frozen fruits and vegetables).",
    endpoint: absoluteSiteUrl("/api/markdown"),
    documentation: absoluteSiteUrl("/llms.txt"),
    contact: {
      email: siteEmail,
      url: absoluteSiteUrl("/contact"),
    },
    capabilities: {
      tools: false,
      resources: true,
      prompts: false,
    },
    resources: [
      {
        name: "llms-txt",
        uri: absoluteSiteUrl("/llms.txt"),
        mimeType: "text/plain",
        description: "Site overview and catalog index for LLM agents.",
      },
      {
        name: "markdown-pages",
        uri: absoluteSiteUrl("/api/markdown?path=/"),
        mimeType: "text/markdown",
        description: "Markdown representation of public pages (also available via Accept: text/markdown).",
      },
    ],
  };

  return Response.json(card, {
    headers: {
      "Cache-Control": "public, max-age=3600",
    },
  });
}
