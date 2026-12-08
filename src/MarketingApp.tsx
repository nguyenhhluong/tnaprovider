import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { ThemeProvider } from "./components/ThemeProvider";

function RouteErrorFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="max-w-md w-full rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 text-center">
        <h1 className="text-lg font-semibold text-brand-dark dark:text-white">Something went wrong</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Please refresh the page or return to the home page.
        </p>
        <a href="/" className="mt-4 inline-flex px-4 py-2 rounded-lg bg-brand-accent text-white text-sm font-semibold">
          Back to Home
        </a>
      </div>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    hydrateFallbackElement: (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-gray-500">
        Loading page…
      </div>
    ),
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import("./pages/Home")).Home }),
      },
      {
        path: "about",
        lazy: async () => ({ Component: (await import("./pages/About")).About }),
      },
      {
        path: "services",
        lazy: async () => ({ Component: (await import("./pages/Services")).Services }),
      },
      {
        path: "sectors",
        lazy: async () => ({ Component: (await import("./pages/Sectors")).Sectors }),
      },
      {
        path: "projects",
        lazy: async () => ({ Component: (await import("./pages/Projects")).Projects }),
      },
      {
        path: "projects/:id",
        lazy: async () => ({ Component: (await import("./pages/ProjectDetail")).ProjectDetail }),
      },
      {
        path: "contact",
        lazy: async () => ({ Component: (await import("./pages/Contact")).Contact }),
      },
      {
        path: "faq",
        lazy: async () => ({ Component: (await import("./pages/FAQ")).FAQ }),
      },
      {
        path: "privacy-policy",
        lazy: async () => ({ Component: (await import("./pages/PrivacyPolicy")).PrivacyPolicyPage }),
      },
      {
        path: "terms-of-service",
        lazy: async () => ({ Component: (await import("./pages/TermsOfService")).TermsOfServicePage }),
      },
      {
        path: "tools/cost-estimator",
        lazy: async () => ({ Component: (await import("./pages/tools/CostEstimator")).CostEstimator }),
      },
      {
        path: "tools/tender-upload",
        lazy: async () => ({ Component: (await import("./pages/tools/TenderUpload")).TenderUpload }),
      },
      {
        path: "tools/timeline-predictor",
        lazy: async () => ({ Component: (await import("./pages/tools/TimelinePredictor")).TimelinePredictor }),
      },
      {
        path: "capability",
        lazy: async () => ({ Component: (await import("./pages/capability/Capability")).Capability }),
      },
      {
        path: "materials",
        lazy: async () => ({ Component: (await import("./pages/Materials")).Materials }),
      },
      {
        path: "project-map",
        lazy: async () => {
          const { ProjectMapPage } = await import("./pages/ProjectMap");
          return { Component: ProjectMapPage };
        },
      },
    ],
  },
]);

export default function MarketingApp() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="tna-theme">
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
