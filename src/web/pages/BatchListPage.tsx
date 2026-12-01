import { useBatches } from "../lib/api.ts";
import { links } from "../lib/router.ts";
import { formatPlantTime } from "../lib/time.ts";
import { Layout } from "../components/Layout.tsx";
import { QueryState } from "../components/QueryState.tsx";
import { StatusBadge } from "../components/StatusBadge.tsx";

export function BatchListPage() {
  const batches = useBatches();
  return (
    <Layout crumbs={[{ label: "Batches" }]}>
      <div className="page-header">
        <h1>Batches</h1>
      </div>
      <div className="card">
        <QueryState query={batches}>
          {(rows) => (
            <table>
              <thead>
                <tr>
                  <th>Lot</th>
                  <th>Product</th>
                  <th>Started</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <a href={links.batch(b.id)}>{b.id}</a>
                    </td>
                    <td>{b.product}</td>
                    <td>{formatPlantTime(b.startedAt)}</td>
                    <td>
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </QueryState>
      </div>
    </Layout>
  );
}
