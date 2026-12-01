import { useBatch } from "../lib/api.ts";
import { links } from "../lib/router.ts";
import { formatPlantTime } from "../lib/time.ts";
import { Layout } from "../components/Layout.tsx";
import { QueryState } from "../components/QueryState.tsx";
import { StatusBadge } from "../components/StatusBadge.tsx";

export function BatchPage({ batchId }: { batchId: string }) {
  const batch = useBatch(batchId);
  return (
    <Layout crumbs={[{ label: "Batches", href: links.batches() }, { label: batchId }]}>
      <QueryState query={batch}>
        {(b) => (
          <>
            <div className="page-header">
              <h1>{b.id}</h1>
              <span className="subtitle">{b.product}</span>
              <StatusBadge status={b.status} />
            </div>

            <div className="stats">
              <div className="stat">
                <div className="label">Started</div>
                <div className="value">{formatPlantTime(b.startedAt)}</div>
              </div>
              <div className="stat">
                <div className="label">Ended</div>
                <div className="value">{b.endedAt ? formatPlantTime(b.endedAt) : "—"}</div>
              </div>
              <div className="stat">
                <div className="label">Steps</div>
                <div className="value">{b.steps.length}</div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2>Steps</h2>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Step</th>
                    <th>Spec</th>
                    <th>Sensor</th>
                    <th>Started</th>
                    <th>Ended</th>
                  </tr>
                </thead>
                <tbody>
                  {b.steps.map((s) => (
                    <tr key={s.id}>
                      <td className="muted">{s.seq}</td>
                      <td>
                        <a href={links.step(s.id)}>{s.name}</a>
                      </td>
                      <td>
                        {s.specMinC}–{s.specMaxC} °C
                      </td>
                      <td>
                        <span className="pill">{s.sensorId}</span>
                      </td>
                      <td>{formatPlantTime(s.startedAt)}</td>
                      <td>{s.endedAt ? formatPlantTime(s.endedAt) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </QueryState>
    </Layout>
  );
}
