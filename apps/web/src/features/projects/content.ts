import crmImg from "@/assets/project-crm.jpg";
import iotImg from "@/assets/project-iot.jpg";
import listingsImg from "@/assets/project-listings.jpg";
import pwaImg from "@/assets/project-pwa.jpg";

import type { Project } from "./types";

export const PAGE_SIZE = 4;

export const projects: readonly Project[] = [
  {
    title: "MLS-Grade Property Listing Engine",
    category: "Listings & Search",
    image: listingsImg,
    ref: "PRJ–01",
    summary:
      "Property listing and search backend on .NET 8 microservices — MLS-style feed ingestion, geo and faceted search, viewing requests, offers, agent commissions and escrow-ready closing payments, built with Repository Pattern and Unit of Work.",
    specs: [
      { label: "Services", value: "9 bounded contexts" },
      { label: "Search", value: "Geo + faceted, Redis-cached" },
      { label: "Uptime", value: "Zero-downtime deploys" },
    ],
    stack: [".NET 8", "DDD", "PostgreSQL", "Redis", "gRPC"],
  },
  {
    title: "Real-Time Property & IoT Dashboard",
    category: "Brokerage Operations",
    image: iotImg,
    ref: "PRJ–02",
    summary:
      "Full-stack operations dashboard tracking building sensors, site logistics and unit handover status live across 1,000+ endpoints with SignalR streaming and telemetry rollups.",
    specs: [
      { label: "Endpoints", value: "1,000+ live" },
      { label: "Latency", value: "Sub-second push" },
      { label: "Frontend", value: "Angular + charts" },
    ],
    stack: ["Angular", "SignalR", "SQL Server", "Docker"],
  },
  {
    title: "Multi-Tenant Brokerage CRM/ERP Sync",
    category: "Brokerage Operations",
    image: crmImg,
    ref: "PRJ–03",
    summary:
      "Synchronization layer between brokerage CRM leads and back-office ERP: tenant-isolated pipelines, hierarchical RBAC per branch and consistent large-scale data transfer.",
    specs: [
      { label: "Tenancy", value: "Isolated per brokerage" },
      { label: "Access", value: "Hierarchical RBAC" },
      { label: "Volume", value: "Bulk-consistent sync" },
    ],
    stack: ["ASP.NET Core", "EF Core", "Azure DevOps", "OAuth 2.0"],
  },
  {
    title: "Listings PWA & Web Vitals",
    category: "Buyer Experience",
    image: pwaImg,
    ref: "PRJ–04",
    summary:
      "SEO-first property browsing experience in Next.js: server-rendered listing pages, image pipelines, saved-search PWA offline mode and near-perfect Core Web Vitals.",
    specs: [
      { label: "Rendering", value: "SSR + ISR" },
      { label: "Mobile", value: "Installable PWA" },
      { label: "SEO", value: "Structured listings" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Redux"],
  },
];
