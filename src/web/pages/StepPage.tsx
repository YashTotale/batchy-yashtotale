import { useStep, useStepExcursions, useStepReadings } from "../lib/api.ts";
import { links } from "../lib/router.ts";
import { formatPlantClock, formatPlantTime } from "../lib/time.ts";
import { Layout, type Crumb } from "../components/Layout.tsx";
import { QueryState } from "../components/QueryState.tsx";

export function StepPage({ stepId }: { stepId: number }) {
  const step = useStep(stepId);
  const excursions = useStepExcursions(stepId);
  const readings = useStepReadings(stepId);

  const crumbs: Crumb[] = [{ label: "Batches", href: links.batches() }];
  if (step.data) {
    crumbs.push({ label: step.data.batchId, href: links.batch(step.data.batchId) }, { label: step.data.name });
  }

  return (
    <Layout crumbs={crumbs}>
      <QueryState query={step}>
        {(s) => (
          <>
            <div className="page-header">
              <h1>{s.name}</h1>
              <span className="subtitle">Step {s.seq}</span>
            </div>

            <div className="stats">
              <div className="stat">
                <div className="label">Spec</div>
                <div className="value">
                  {s.specMinC}–{s.specMaxC} °C
                </div>
              </div>
              <div className="stat">
                <div className="label">Sensor</div>
                <div className="value">{s.sensor.id}</div>
                <div className="hint">{s.sensor.name}</div>
              </div>
              <div className="stat">
                <div className="label">Started</div>
                <div className="value">{formatPlantTime(s.startedAt)}</div>
              </div>
              <div className="stat">
                <div className="label">Ended</div>
                <div className="value">{s.endedAt ? formatPlantTime(s.endedAt) : "In progress"}</div>
              </div>
            </div>

            <section className="card">
              <div className="card-header">
                <h2>Temperature excursions</h2>
              </div>
              <QueryState query={excursions}>
                {(rows) => rows.length === 0 ? (
                  <p className="state">No temperature excursions observed.</p>
                ) : (
                  <div className="scroll">
                    <table aria-label="Temperature excursions">
                      <thead>
                        <tr>
                          <th>First reading</th>
                          <th>Last reading</th>
                          <th className="num">Duration</th>
                          <th className="num">Peak</th>
                          <th className="num">Outside spec</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((e, i) => {
                          const high = e.direction === "high";
                          const deviation = high ? e.peakCelsius - s.specMaxC : s.specMinC - e.peakCelsius;
                          return (
                            <tr key={i}>
                              <td>{formatPlantTime(e.startedAt)}</td>
                              <td>{formatPlantTime(e.endedAt)}</td>
                              <td className="num">{e.durationSeconds} s</td>
                              <td className="num">{e.peakCelsius.toFixed(2)} °C</td>
                              <td className="num">{deviation.toFixed(2)} °C {high ? "above" : "below"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </QueryState>
            </section>

            <div className="card">
              <div className="card-header">
                <h2>Readings</h2>
                {readings.data && <span className="meta">{readings.data.length} readings</span>}
              </div>
              <QueryState query={readings}>
                {(rows) => (
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th className="num">Raw (mA)</th>
                          <th className="num">Temperature (°C)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r, i) => {
                          const outOfSpec = r.celsius < s.specMinC || r.celsius > s.specMaxC;
                          return (
                            <tr key={i} className={outOfSpec ? "out-of-spec" : undefined}>
                              <td>{formatPlantClock(r.ts)}</td>
                              <td className="num">{r.rawMa.toFixed(3)}</td>
                              <td className="num">{r.celsius.toFixed(2)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </QueryState>
            </div>
          </>
        )}
      </QueryState>
    </Layout>
  );
}
