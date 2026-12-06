"use client";

import { useEffect } from "react";
import { siteEmail, siteFacebook, siteName, sitePhone } from "@/config/site";

type WebMcpTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown> | unknown;
};

type ModelContext = {
  registerTool?: (tool: WebMcpTool) => void;
  unregisterTool?: (name: string) => void;
};

type NavigatorWithModelContext = Navigator & { modelContext?: ModelContext };

const REGISTERED_TOOLS = ["get_company_info", "browse_catalog", "open_contact_page"];

export function WebMcpTools() {
  useEffect(() => {
    const nav = navigator as NavigatorWithModelContext;
    const register = nav.modelContext?.registerTool?.bind(nav.modelContext);
    if (!register) return;

    const tools: WebMcpTool[] = [
      {
        name: "get_company_info",
        description: "Get AMAC Group (Akromax) company details, IQF/blast-freezing capabilities, and export contact channels.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: () => ({
          name: siteName,
          brand: "Akromax",
          location: "Alexandria, Egypt",
          email: siteEmail,
          telephone: sitePhone,
          facebook: siteFacebook,
          methods: ["IQF (Individually Quick Frozen)", "Blast Freezing"],
        }),
      },
      {
        name: "browse_catalog",
        description: "Fetch AMAC Group frozen fruits and vegetables catalog in structured Markdown.",
        inputSchema: {
          type: "object",
          properties: {
            category: { type: "string", enum: ["all", "fruits", "vegetables"], description: "Product category filter" },
          },
          additionalProperties: false,
        },
        execute: async (input) => {
          const category = input?.category === "fruits" || input?.category === "vegetables" ? `/${input.category}` : "";
          const res = await fetch(`/api/markdown?path=${encodeURIComponent(`/products${category}`)}`);
          return { markdown: await res.text() };
        },
      },
      {
        name: "open_contact_page",
        description: "Navigate the browser to the AMAC Group export enquiry and quotation page.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: () => {
          window.location.assign("/contact");
          return { navigatedTo: "/contact" };
        },
      },
    ];

    try {
      for (const tool of tools) register(tool);
    } catch {
      // Ignore duplicate registration or unsupported browser contexts
    }

    return () => {
      const unregister = nav.modelContext?.unregisterTool?.bind(nav.modelContext);
      if (!unregister) return;
      try {
        for (const name of REGISTERED_TOOLS) unregister(name);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  return null;
}
