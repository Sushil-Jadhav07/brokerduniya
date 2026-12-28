import { createBrowserRouter } from "react-router";
import type { ComponentType } from "react";
import { RootLayout, Splash } from "@/layouts/root-layout";
import SiteLayout from "@/layouts/site-layout";
import ErrorPage from "@/pages/error";
import NotFound from "@/pages/not-found";

/** Each page is its own download, fetched the first time someone opens it. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default });

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    HydrateFallback: Splash,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <SiteLayout />,
        errorElement: <ErrorPage />,
        children: [
          { index: true, lazy: page(() => import("@/pages/site/home")) },
          { path: "builders", lazy: page(() => import("@/pages/site/builders")) },
          { path: "builders/:id", lazy: page(() => import("@/pages/site/builder-detail")) },
          { path: "enquire", lazy: page(() => import("@/pages/site/enquire")) },
          { path: "track", lazy: page(() => import("@/pages/site/track")) },
          { path: "compare", lazy: page(() => import("@/pages/site/compare")) },
          { path: "info/:slug", lazy: page(() => import("@/pages/site/info-detail")) },
          { path: "login", lazy: page(() => import("@/pages/site/login")) },
          { path: "projects", lazy: page(() => import("@/pages/site/projects")) },
          { path: "projects/:id", lazy: page(() => import("@/pages/site/projects-detail")) },
          { path: "properties/:id", lazy: page(() => import("@/pages/site/properties-detail")) },
          { path: "register", lazy: page(() => import("@/pages/site/register")) },
          { path: "saved", lazy: page(() => import("@/pages/site/saved")) },
          { path: "search", lazy: page(() => import("@/pages/site/search")) },
          { path: "sell", lazy: page(() => import("@/pages/site/sell")) },
          {
            path: "account",
            lazy: page(() => import("@/layouts/account-layout")),
            children: [
              { index: true, lazy: page(() => import("@/pages/account/overview")) },
              { path: "comparisons", lazy: page(() => import("@/pages/account/comparisons")) },
              { path: "enquiries", lazy: page(() => import("@/pages/account/enquiries")) },
              { path: "notifications", lazy: page(() => import("@/pages/account/notifications")) },
              { path: "recent", lazy: page(() => import("@/pages/account/recent")) },
              { path: "saved", lazy: page(() => import("@/pages/account/saved")) },
              { path: "searches", lazy: page(() => import("@/pages/account/searches")) },
              { path: "settings", lazy: page(() => import("@/pages/account/settings")) },
            ],
          },
          { path: "*", element: <NotFound /> },
        ],
      },
      {
        path: "broker",
        lazy: page(() => import("@/layouts/broker-layout")),
        children: [
          { index: true, lazy: page(() => import("@/pages/broker/overview")) },
          { path: "analytics", lazy: page(() => import("@/pages/broker/analytics")) },
          { path: "clients", lazy: page(() => import("@/pages/broker/clients")) },
          { path: "meetings", lazy: page(() => import("@/pages/broker/meetings")) },
          { path: "notifications", lazy: page(() => import("@/pages/broker/notifications")) },
          { path: "plans", lazy: page(() => import("@/pages/broker/plans")) },
          { path: "properties", lazy: page(() => import("@/pages/broker/properties")) },
          { path: "properties/:id/edit", lazy: page(() => import("@/pages/broker/properties-edit")) },
          { path: "properties/:id/preview", lazy: page(() => import("@/pages/broker/properties-preview")) },
          { path: "properties/new", lazy: page(() => import("@/pages/broker/properties-new")) },
          { path: "settings", lazy: page(() => import("@/pages/broker/settings")) },
          { path: "*", element: <NotFound /> },
        ],
      },
      {
        path: "admin",
        lazy: page(() => import("@/layouts/admin-layout")),
        children: [
          { index: true, lazy: page(() => import("@/pages/admin/overview")) },
          { path: "agencies", lazy: page(() => import("@/pages/admin/agencies")) },
          { path: "analytics", lazy: page(() => import("@/pages/admin/analytics")) },
          { path: "approvals", lazy: page(() => import("@/pages/admin/approvals")) },
          { path: "brokers", lazy: page(() => import("@/pages/admin/brokers")) },
          { path: "brokers/:id", lazy: page(() => import("@/pages/admin/broker-detail")) },
          { path: "meetings", lazy: page(() => import("@/pages/admin/meetings")) },
          { path: "catalogue", lazy: page(() => import("@/pages/admin/catalogue")) },
          { path: "content", lazy: page(() => import("@/pages/admin/content")) },
          { path: "customers", lazy: page(() => import("@/pages/admin/customers")) },
          { path: "enquiries", lazy: page(() => import("@/pages/admin/enquiries")) },
          { path: "featured", lazy: page(() => import("@/pages/admin/featured")) },
          { path: "notifications", lazy: page(() => import("@/pages/admin/notifications")) },
          { path: "plans", lazy: page(() => import("@/pages/admin/plans")) },
          { path: "properties", lazy: page(() => import("@/pages/admin/properties")) },
          { path: "reports", lazy: page(() => import("@/pages/admin/reports")) },
          { path: "settings", lazy: page(() => import("@/pages/admin/settings")) },
          { path: "verification", lazy: page(() => import("@/pages/admin/verification")) },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);
