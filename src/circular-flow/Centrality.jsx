import { useMemo } from 'react';
import CountyMap from './CountyMap';
import Legend from './Legend';
import { makeLinearScale, readPalette } from './colorScale';
import { topIndices } from './model';

const LIST_COUNT = 8;
const times = v => `${v.toFixed(1)}×`;

// Static map of centrality by *starting* county: give a dollar to consumers who live there and
// let it circulate -- most of it eventually leaks out as tax or spending abroad, but along the
// way it gets spent again and again. Centrality counts how many *additional* times, on average,
// that dollar gets spent again domestically before it's gone. Closely related to the multiplier
// (both solve the same I - M*D system), but counts spending events rather than income, so a
// county can churn money many times without necessarily generating the most income from it (that
// depends on the tax rate where the income lands too).
export default function Centrality({ data }) {
  const { names, geo, totals } = data;
  const palette = useMemo(() => readPalette(), []);
  const values = useMemo(() => Float64Array.from(totals.centrality), [totals]);

  const summary = useMemo(() => {
    const sorted = Array.from(values).sort((a, b) => a - b);
    const at = q => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
    return { min: sorted[0], max: sorted[sorted.length - 1], median: at(0.5), p5: at(0.05), p95: at(0.95) };
  }, [values]);
  const scale = useMemo(() => makeLinearScale(palette, summary.min, summary.max), [palette, summary]);

  const highest = topIndices(values, LIST_COUNT);
  const lowest = topIndices(Float64Array.from(values, v => -v), LIST_COUNT);

  const describe = i => ({
    title: names[i],
    rows: [
      ['Centrality', `${values[i].toFixed(2)}×`],
      ['Multiplier', `${totals.multiplier[i].toFixed(2)}×`],
    ],
  });

  const list = indices => (
    <table className="flow-table">
      <tbody>
        {indices.map(i => (
          <tr key={i}>
            <th scope="row">{names[i]}</th>
            <td>{values[i].toFixed(2)}×</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <section className="flow-overview" aria-labelledby="flow-centrality-title">
      <header className="flow-intro">
        <p className="section__label">Where a dollar starts</p>
        <h2 id="flow-centrality-title" className="section__title">How many times does it keep circulating?</h2>
        <p className="flow-intro__lead">
          Give one dollar to the consumers who live in a county and let it circulate. Almost all of
          it eventually leaks out &mdash; paid as income tax or spent abroad &mdash; but along the way
          it gets spent again and again. This map counts how many <em>additional</em> times, on
          average, a dollar starting in each county gets spent again domestically before that
          happens: a county&rsquo;s centrality in the flow. It&rsquo;s closely related to the
          multiplier above, but a different question &mdash; centrality counts how often the dollar
          changes hands, not how much income it generates along the way, so the two can rank
          counties a little differently.
        </p>
      </header>

      <div className="flow-layout">
        <div className="flow-stage">
          <CountyMap
            geo={geo}
            values={values}
            amount={1}
            colorScale={scale}
            describe={describe}
            label="Map of U.S. counties shaded by centrality: how many additional times a dollar given to consumers there gets spent again domestically before it is taxed or spent abroad."
          />
          <Legend scale={scale} caption="Centrality: additional times re-spent domestically" formatTick={times} />
        </div>

        <aside className="flow-side" aria-label="Centrality summary">
          <dl className="flow-stats">
            <div>
              <dt>Median county</dt>
              <dd>{summary.median.toFixed(2)}×</dd>
            </div>
            <div>
              <dt>Range</dt>
              <dd>{summary.min.toFixed(1)}–{summary.max.toFixed(1)}×</dd>
            </div>
          </dl>
          <p className="flow-field__hint">
            Nine in ten counties fall between {summary.p5.toFixed(2)}× and {summary.p95.toFixed(2)}×.
            A county scores higher here when its spending tends to land back with people who spend
            a large share of it again, rather than losing it to tax or to spending abroad right
            away &mdash; regardless of how much income that re-spending ends up generating.
          </p>

          <h3 className="flow-side__title">Highest centrality</h3>
          {list(highest)}
          <h3 className="flow-side__title">Lowest centrality</h3>
          {list(lowest)}
        </aside>
      </div>
    </section>
  );
}
