import data from './demographics-table.json';

const BASE = import.meta.env.BASE_URL;
const TEX_URL = `${BASE}circular-flow/regression/demographics_regression_table.tex`;

const COLUMNS = [
  { key: 'raw', label: 'Raw' },
  { key: 'adj', label: '+ County size' },
  { key: 'joint', label: 'All variables jointly' },
];

// *** p<0.01, ** p<0.05, * p<0.10 -- the conventional thresholds, not the (stricter) Bonferroni
// bar that decided which rows are shown at all (see the notes below the table).
function stars(p) {
  return p < 0.01 ? '***' : p < 0.05 ? '**' : p < 0.10 ? '*' : '';
}

// Renders the same numbers as demographics_regression_table.tex, as an HTML table in standard
// economics format (booktabs-style rules, coefficient over robust SE, significance stars).
export default function RegressionTable() {
  return (
    <div className="reg-table-wrap">
      <div className="reg-table-header">
        <h3 className="flow-side__title">County demographics and the within-county spending share</h3>
        <a className="flow-link" href={TEX_URL} download>Download the LaTeX source</a>
      </div>
      <p className="reg-table__scroll-hint" aria-hidden="true">Swipe to see all three columns &rarr;</p>
      <table className="reg-table">
        <thead>
          <tr>
            <th scope="col"></th>
            {COLUMNS.map((c, i) => <th key={c.key} scope="col" className="reg-table__num">({i + 1})</th>)}
          </tr>
          <tr>
            <th scope="col">Demographic</th>
            {COLUMNS.map(c => <th key={c.key} scope="col" className="reg-table__num">{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.rows.map(row => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {COLUMNS.map(c => (
                <td key={c.key} className="reg-table__num">
                  {row[c.key].coef.toFixed(2)}{stars(row[c.key].p)}
                  <span className="reg-table__se">({row[c.key].se.toFixed(2)})</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">County size controls</th>
            <td className="reg-table__num">No</td>
            <td className="reg-table__num">Yes</td>
            <td className="reg-table__num">Yes</td>
          </tr>
          <tr>
            <th scope="row">Observations</th>
            {COLUMNS.map(c => <td key={c.key} className="reg-table__num">{data.n.toLocaleString('en-US')}</td>)}
          </tr>
          <tr>
            <th scope="row">R&sup2;</th>
            <td className="reg-table__num"></td>
            <td className="reg-table__num"></td>
            <td className="reg-table__num">{data.jointR2.toFixed(3)}</td>
          </tr>
        </tfoot>
      </table>
      <p className="reg-table__notes">
        <i>Notes:</i> outcome is the share of a county&rsquo;s residents&rsquo; consumer spending that
        stays inside the county (percentage points). Each demographic is standardized to mean 0,
        standard deviation 1, so coefficients are percentage points per SD. Columns (1) and (2) each
        report a separate bivariate regression per row; column (2) adds log population and log density
        as controls. Column (3) reports one multivariate regression with all nine demographics and the
        same two size controls together. Heteroskedasticity-robust (HC1) standard errors in parentheses.{' '}
        <sup>*</sup>p&lt;0.10, <sup>**</sup>p&lt;0.05, <sup>***</sup>p&lt;0.01. Rows are the demographics
        whose column-(2) coefficient clears a Bonferroni-corrected threshold for testing 14 demographics
        at once (family-wise 5%, per-test &alpha;={data.bonferroniAlpha}); source: ACS 2021 5-year
        estimates and the county-to-county spending shares. Each county is one observation.
      </p>
    </div>
  );
}
