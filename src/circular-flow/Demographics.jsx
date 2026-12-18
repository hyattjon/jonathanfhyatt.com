import RegressionTable from './RegressionTable';

const BASE = import.meta.env.BASE_URL;
const IMG_DIR = `${BASE}circular-flow/regression/`;

// Static companion to the maps above: how a county's demographics relate to how much of its
// own residents' spending it keeps (the diagonal of the spending-shares matrix that drives
// everything above), from a set of county-level OLS regressions run separately (2021 ACS
// demographics against the 2025 spending shares; 3,141 counties, unweighted, HC1 robust SEs).
// Only demographics that are statistically significant holding county size fixed are shown here
// -- 9 of the 14 tested, after correcting for testing all 14 at once (Bonferroni, family-wise 5%).
export default function Demographics() {
  return (
    <section className="flow-overview" aria-labelledby="flow-demographics-title">
      <header className="flow-intro">
        <p className="section__label">A separate question</p>
        <h2 id="flow-demographics-title" className="section__title">Which counties keep more of their spending at home?</h2>
        <p className="flow-intro__lead">
          Everything above traces a dollar through the network; this instead asks what kind of county
          sits where in it. For each county, its own-county spending share &mdash; how much of its
          residents&rsquo; spending stays inside the county, the diagonal of the same spending-shares
          matrix that drives the maps above &mdash; is regressed against 14 county demographics (age,
          education, income, race and ethnicity, commuting, homeownership) one at a time, both on their
          own and holding county size (log population and log density) fixed. Shown below are the 9
          that are statistically significant holding size fixed, after correcting for testing all 14 at
          once (Bonferroni, family-wise 5%, so a per-demographic threshold of p &lt; 0.0036).
        </p>
        <details className="flow-notes">
          <summary>What stands out, and the caveats</summary>
          <ul>
            <li>
              Size dominates: population and density alone explain 47% of the variation; adding all 14
              demographics only brings it to 55%. Several raw relationships that don&rsquo;t survive this
              correction &mdash; household income, poverty rate, age 65+ &mdash; were really just picking
              up county size, not an independent relationship.
            </li>
            <li>
              What holds up: a county with more residents holding a bachelor&rsquo;s degree or higher
              keeps more spending at home (+1.9 points per standard deviation, holding size fixed);
              counties with longer commutes or more owner-occupied homes keep less (&minus;2.8 and
              &minus;2.2 points per SD).
            </li>
            <li>
              These are associations from a linear fit, not causal effects, and a Bonferroni correction
              is conservative by design &mdash; a demographic just outside the cutoff isn&rsquo;t
              necessarily unrelated. Each county counts once, regardless of population. The full
              regression table, with all three specifications, is below the figures.
            </li>
          </ul>
        </details>
      </header>

      <figure className="flow-figure">
        <picture>
          <source media="(max-width: 640px)" srcSet={`${IMG_DIR}demographics_own_share_slopes_mobile.png`} />
          <img
            src={`${IMG_DIR}demographics_own_share_slopes.png`}
            alt="Two panels of fitted lines, one per statistically significant demographic, on a common standardized x-axis from -2 to +2 SD. Left panel (raw, one demographic at a time): the steepest positive lines are Bachelor's degree or higher and foreign-born share; the steepest negative are owner-occupied homes and median age. Right panel (holding county size fixed): most lines flatten; Bachelor's degree or higher still slopes up, commute time and owner-occupied homes still slope down the most."
            loading="lazy"
          />
        </picture>
        <figcaption>
          Every significant demographic&rsquo;s fitted line on one scale. Blue means a higher share of
          own-county spending where the demographic is higher; red means lower. Holding county size
          fixed (right, or lower on a phone) flattens most of the raw picture.
        </figcaption>
      </figure>

      <figure className="flow-figure">
        <picture>
          <source media="(max-width: 640px)" srcSet={`${IMG_DIR}demographics_own_share_lines_mobile.png`} />
          <img
            src={`${IMG_DIR}demographics_own_share_lines.png`}
            alt="Grid of 9 scatter plots, one per statistically significant demographic, each showing county-level own-spending share (0-25%) against that demographic, with 20 binned averages, a raw fit line, and a size-adjusted fit line. Most demographics show a much flatter size-adjusted line than raw line."
            loading="lazy"
          />
        </picture>
        <figcaption>
          Every significant demographic on its own panel: binned county averages (gray dots), the raw
          fit (blue), and the fit holding county size fixed (orange dashed).
        </figcaption>
      </figure>

      <RegressionTable />
    </section>
  );
}
