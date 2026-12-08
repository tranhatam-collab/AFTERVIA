import { BRAND } from '../../../lib/brand.ts';
import { cardsFor } from '../../../lib/emergency/cards.ts';
import { isLocale, LOCALES, localePath, type Locale } from '../../../lib/i18n/locales.ts';
import { MESSAGES } from '../../../lib/i18n/messages.ts';
import { alertPageView, loadAlertSnapshot } from '../../../lib/alerts/page.ts';
import { pageMetadata } from '../../../lib/seo/page.ts';
import type { Metadata } from 'next';

export function generateStaticParams(): { locale: Locale }[] {
  return LOCALES.map((locale) => ({ locale }));
}

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const other: Locale = locale === 'en' ? 'vi' : 'en';
  return pageMetadata({
    locale,
    path: 'alerts/',
    title: `${MESSAGES[locale].alertsTitle} · ${BRAND.name}`,
    description: MESSAGES[locale].alertsLead,
  });
}

export default async function AlertsPage({ params }: Params) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : 'en';
  const other: Locale = locale === 'en' ? 'vi' : 'en';
  const m = MESSAGES[locale];
  const published = new Set(cardsFor(locale).map((v) => v.item.data.id));
  const view = alertPageView(loadAlertSnapshot(), locale, published);
  return (
    <>
      <a className="skip" href="#main">{m.skipToContent}</a>
      <header className="top">
        <p className="brand">
          {BRAND.name}
          {locale === 'vi' ? <span className="brand-vi"> · {BRAND.nameVi}</span> : null}
        </p>
        <a href={localePath(other, 'alerts/')} hrefLang={other} lang={other}>
          {MESSAGES[other].otherLanguageLabel}
        </a>
      </header>
      <main id="main">
        <p><a href={localePath(locale)}>{m.helpBackHome}</a></p>
        <h1>{m.alertsTitle}</h1>
        <p className="lead">{m.alertsLead}</p>
        {!view.hasSnapshot ? (
          <p className="notice">{m.alertsNoSnapshot}</p>
        ) : (
          <>
            <p className="footnote">{m.alertsGeneratedAt}: {view.generatedAt}</p>
            <section aria-labelledby="alerts-sources">
              <h2 id="alerts-sources">{m.helpSourceLabel}</h2>
              <ul className="situations">
                {view.sources.map((s) => (
                  <li key={s.source}>
                    <strong>{s.source}</strong> · {s.lastUpdated}
                    <br />
                    <span>{s.note}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="alerts-list">
              <h2 id="alerts-list">{m.alertsTitle}</h2>
              {view.alerts.length === 0 ? (
                <p>{m.alertsNoneInForce}</p>
              ) : (
                <ul className="situations">
                  {view.alerts.map((a) => (
                    <li key={a.key}>
                      <strong>{a.headline}</strong>
                      <br />
                      <span>{a.sender}</span>
                      <dl>
                        {a.facts.map((f) => (
                          <div key={f.label}>
                            <dt>{f.label}</dt>
                            <dd>{f.value}</dd>
                          </div>
                        ))}
                      </dl>
                      {a.url ? <p><a href={a.url}>{a.sender}</a></p> : null}
                      {a.cardId ? (
                        <p><a href={localePath(locale, `emergency/${a.cardId}/`)}>{m.alertsOpenGuide}</a></p>
                      ) : (
                        <p className="footnote">{m.alertsNoCard}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
        <p><a href={localePath(locale, 'emergency/')}>{m.emergencyBackEmergency}</a></p>
      </main>
    </>
  );
}
