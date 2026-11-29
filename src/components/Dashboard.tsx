import { HOME } from '../content'
import { Ticker } from './ui'

/** Product dashboard preview. Only uses the labels/figures present on the original site; the chart shapes are purely decorative. */
export function DashboardPreview() {
  const d = HOME.dashboard
  return (
    <div className="dash">
      <div className="dash-bar" aria-hidden="true">
        <i /><i /><i />
        <span className="dash-url">{d.url}</span>
      </div>
      <div className="dash-body">
        <aside className="dash-side" aria-hidden="true">
          <div className="dash-brand"><span /><b /></div>
          {d.nav.map((n, i) => (
            <div key={n} className={`dash-nav ${i === 0 ? 'is-active' : ''}`}>
              <span className="dash-nav-dot" />
              <span className="dash-nav-label">{n}</span>
            </div>
          ))}
        </aside>
        <div className="dash-main">
          <ul className="dash-stats">
            {d.stats.map((s, i) => (
              <li key={s.label} className={`dash-stat s${i}`}>
                <span className="dash-ico" aria-hidden="true" />
                <Ticker value={s.value} />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
          <div className="dash-panel" aria-hidden="true">
            <div className="dash-panel-head"><b /><i /></div>
            {[90, 65, 80, 45, 70].map((w, i) => (
              <div className="dash-row" key={i}>
                <span className="dash-tag" />
                <span className="dash-track"><span className={`dash-fill ${i % 2 ? 'alt' : ''}`} style={{ width: `${w}%`, animationDelay: `${0.9 + i * 0.1}s` }} /></span>
                <span className="dash-num" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
