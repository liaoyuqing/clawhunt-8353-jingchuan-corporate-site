import { Link } from "react-router-dom";
import { catalog, scenarios, siteCopy } from "../lib/data";
import { seriesCounts, summarizeCatalog } from "../lib/filter";
import { formatTorque } from "../lib/format";
import { SectionIntro } from "../components/SectionIntro";
import { HeroArt } from "../components/HeroArt";
import { IconArrowRight, IconCheck, IconClipboard, IconGauge, IconShield } from "../components/Icons";

const VALUE_ICONS = [IconShield, IconGauge, IconClipboard];

export function HomePage() {
  const copy = siteCopy.home;
  const summary = summarizeCatalog(catalog);
  const counts = seriesCounts(catalog);
  const statValues: Record<string, number> = { series: summary.seriesCount, models: summary.modelCount, industries: scenarios.length, response: 1 };
  const statLabels: Record<string, string> = { series: "产品系列", models: "标准目录", industries: "应用行业", response: "技术响应" };
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{copy.heroKicker}</p>
            <h1 className="hero-title">{copy.heroTitle}</h1>
            <p className="hero-lead">{copy.heroLead}</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to={copy.primaryCta.path}>{copy.primaryCta.label}<IconArrowRight size={18} /></Link>
              <Link className="btn btn-outline btn-lg" to={copy.secondaryCta.path}>{copy.secondaryCta.label}</Link>
            </div>
            <ul className="hero-points">
              <li><IconCheck size={16} />目录口径统一：{summary.seriesCount} 大系列 / {summary.modelCount} 款标准机型</li>
              <li><IconCheck size={16} />工况选型、最多 3 款对照与询价清单跨页联动</li>
              <li><IconCheck size={16} />数据与字体均来自本地，不依赖在线接口</li>
            </ul>
          </div>
          <div className="hero-art"><HeroArt /></div>
        </div>
      </section>

      <section className="section section-stats" aria-label="霁川关键数字">
        <div className="container">
          <dl className="stats-grid">
            {copy.stats.map((stat) => (
              <div className="stat-card" key={stat.key}>
                <dt className="stat-label">{statLabels[stat.key]}</dt>
                <dd className="stat-value" data-testid={`home-${stat.key}-count`}>{statValues[stat.key]}<span className="stat-unit">{stat.unit}</span></dd>
                <dd className="stat-detail">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section" aria-labelledby="home-series-title">
        <div className="container">
          <SectionIntro kicker={copy.sections.seriesKicker} title={copy.sections.seriesTitle} lead={copy.sections.seriesLead} titleId="home-series-title" />
          <div className="series-grid">
            {catalog.series.map((series) => (
              <article className="card series-card" key={series.code} data-testid={`home-series-${series.code}`}>
                <div className="series-card-head">
                  <span className="series-code">{series.code}</span>
                  <span className="series-count">{counts[series.code]} 款机型</span>
                </div>
                <h3 className="series-name">{series.name}</h3>
                <p className="series-tagline">{series.tagline}</p>
                <p className="series-summary">{series.summary}</p>
                <ul className="series-highlights">
                  {series.highlights.map((item) => <li key={item}><IconCheck size={14} />{item}</li>)}
                </ul>
                <Link className="text-link" to={`/products?series=${series.code}`}>查看 {series.shortName} 全部机型<IconArrowRight size={16} /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tinted" aria-labelledby="home-flow-title">
        <div className="container">
          <SectionIntro kicker={copy.sections.flowKicker} title={copy.sections.flowTitle} titleId="home-flow-title" />
          <ol className="flow-grid">
            {copy.sections.flowSteps.map((step, index) => (
              <li className="flow-step" key={step.title}>
                <span className="flow-index">0{index + 1}</span>
                <h3 className="flow-title">{step.title}</h3>
                <p className="flow-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="home-industries-title">
        <div className="container">
          <SectionIntro kicker={copy.sections.industriesKicker} title={copy.sections.industriesTitle} lead={copy.sections.industriesLead} titleId="home-industries-title" />
          <div className="industry-grid">
            {scenarios.map((scenario) => (
              <article className="card industry-preview" key={scenario.slug}>
                <p className="eyebrow">{scenario.kicker}</p>
                <h3 className="industry-name">{scenario.name}</h3>
                <p className="muted">{scenario.summary}</p>
                <dl className="industry-facts">
                  {scenario.metrics.slice(0, 2).map((metric) => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}
                </dl>
                <Link className="text-link" to={`/selector?scenario=${scenario.slug}`}>按此工况试算<IconArrowRight size={16} /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="home-values-title">
        <div className="container">
          <SectionIntro kicker="为什么是霁川" title="让每一次选型都能被复核" titleId="home-values-title" />
          <div className="value-grid">
            {copy.valueProps.map((value, index) => {
              const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
              return (
                <article className="card value-card" key={value.title}>
                  <span className="value-icon"><Icon size={22} /></span>
                  <h3 className="value-title">{value.title}</h3>
                  <p className="muted">{value.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-cta">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2 className="cta-title">{copy.ctaBand.title}</h2>
              <p className="cta-body">{copy.ctaBand.body}</p>
            </div>
            <Link className="btn btn-accent btn-lg" to={copy.ctaBand.action.path}>{copy.ctaBand.action.label}<IconArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      <div className="catalog-strip" aria-hidden="true">
        <div className="container catalog-strip-inner">
          {catalog.models.filter((_, index) => index % 3 === 1).map((model) => (
            <span key={model.id}>{model.id} · {formatTorque(model.ratedTorqueNm)} · {model.ipRating}</span>
          ))}
        </div>
      </div>
    </>
  );
}