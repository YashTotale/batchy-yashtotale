import { useRoute } from "./lib/router.ts";
import { Layout } from "./components/Layout.tsx";
import { BatchListPage } from "./pages/BatchListPage.tsx";
import { BatchPage } from "./pages/BatchPage.tsx";
import { StepPage } from "./pages/StepPage.tsx";

export function App() {
  const route = useRoute();
  switch (route.page) {
    case "batches":
      return <BatchListPage />;
    case "batch":
      return <BatchPage batchId={route.batchId} />;
    case "step":
      return <StepPage stepId={route.stepId} />;
    default:
      return (
        <Layout crumbs={[{ label: "Not found" }]}>
          <p>Page not found.</p>
        </Layout>
      );
  }
}
