import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { pingHealth } from '../../api/health.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import BenawaLogo from '../common/BenawaLogo.jsx';
import { DEVELOPER_CONTACT, PROVIDER_APP_URL } from '../../data/developer.js';

// Primary admin nav: overview, providers, users, calls, critical contacts, site contact, policy, terms, Benawa.
const NAV_ITEMS = [
  {
    path: '/',
    glyph: '⚡',
    label: ['Pulse', 'نبض', 'نبض'],
    caption: ['Live province signals', 'د ولایت ژوندي سیګنالونه', 'سیگنال‌های زنده ولایت'],
  },
  {
    path: '/providers',
    glyph: '🏥',
    label: ['Providers', 'خدمتونه', 'ارائه‌دهندگان'],
    caption: ['Approvals & verifications', 'تایید او بیاکتنه', 'تأیید و بررسی'],
  },
  {
    path: '/users',
    glyph: '👤',
    label: ['App users', 'د اپ کاروونکي', 'کاربران اپ'],
    caption: ['Registered mobile accounts', 'ثبت شوي موبایل حسابونه', 'حساب‌های ثبت‌شده موبایل'],
  },
  {
    path: '/calls',
    glyph: '📞',
    label: ['Call log', 'د زنګونو ثبت', 'ثبت تماس‌ها'],
    caption: ['Who called which service', 'کوم کاروونکي کوم خدمت ته زنګ وهلی', 'چه کسی به کدام خدمت زنگ زده'],
  },
  {
    path: '/critical-contacts',
    glyph: '☎',
    label: ['Critical lines', 'بیړني کرښې', 'خطوط حیاتی'],
    caption: ['Offline emergency numbers', 'بې انټرنېټ بیړني شمېرې', 'شماره‌های اضطراری آفلاین'],
  },
  {
    path: '/site-contact',
    glyph: '☎',
    label: ['Contact Page', 'د اړیکې پاڼه', 'صفحه تماس'],
    caption: ['Provider HQ contact info', 'د مرکزي دفتر اړیکه', 'اطلاعات تماس دفتر مرکزی'],
  },
  {
    path: '/policy',
    glyph: '📄',
    label: ['Privacy policy', 'د محرمیت تګلاره', 'سیاست حریم خصوصی'],
    caption: ['Legal text shown in the apps', 'په اپونو کې قانوني متن', 'متن حقوقی در اپ‌ها'],
  },
  {
    path: '/terms',
    glyph: '⚖',
    label: ['Terms of use', 'د کارولو شرطونه', 'شرایط استفاده'],
    caption: ['Store listing legal page', 'د پلورنځي قانوني پاڼه', 'صفحه حقوقی فروشگاه'],
  },
  {
    path: '/benawa',
    glyph: '🏛',
    label: ['Benawa University', 'بینوا پوهنتون', 'پوهنتون بینوا'],
    caption: ['About section in the apps', 'په اپونو کې د پوهنتون برخه', 'بخش پوهنتون در اپ‌ها'],
  },
];

// Language chips for switching the admin UI among English, Dari, and Pashto.
const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'dr', label: 'دری' },
  { code: 'ps', label: 'پښتو' },
];

// Builds a short relative-time string for the last successful or failed API health check.
const formatCheckedAgo = (checkedAt, translate) => {
  if (!checkedAt) {
    return translate('Checking API…', 'API چک کېږي…', 'در حال بررسی API…');
  }
  // Elapsed whole seconds since the last health check timestamp.
  const seconds = Math.max(0, Math.round((Date.now() - checkedAt) / 1000));
  if (seconds < 10) {
    return translate('checked just now', 'همدا اوس چک شو', 'همین الان بررسی شد');
  }
  if (seconds < 60) {
    return translate(`${seconds}s ago`, `${seconds} ثانیې وړاندې`, `${seconds} ثانیه پیش`);
  }
  // Elapsed whole minutes when the last check was a minute or more ago.
  const minutes = Math.round(seconds / 60);
  return translate(`${minutes} min ago`, `${minutes} دقیقې وړاندې`, `${minutes} دقیقه پیش`);
};

// Left navigation for the Bashper Khidmatuna admin dashboard: brand, routes, theme, language, and API status.
const Sidebar = ({ onNavigate }) => {
  // Active language, setter, and triple-string translator for EN/PS/DR labels.
  const { language, setLanguage, translate } = useLanguage();
  // Backend health: null while connecting, true online, false unreachable.
  const [apiOnline, setApiOnline] = useState(null);
  // Timestamp of the last health ping used for the "checked ago" footer text.
  const [checkedAt, setCheckedAt] = useState(null);
  // Tick counter that re-renders so the relative "checked ago" label stays fresh.
  const [, setTick] = useState(0);

  useEffect(() => {
    // Aborts in-flight health requests when the sidebar unmounts.
    const controller = new AbortController();
    // Pings the API health endpoint and updates online/offline footer state.
    const ping = () => {
      pingHealth({ signal: controller.signal })
        .then((data) => {
          setApiOnline(data?.status === 'ok');
          setCheckedAt(Date.now());
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setApiOnline(false);
          setCheckedAt(Date.now());
        });
    };

    ping();
    // Periodic health checks every 45 seconds.
    const pingTimer = setInterval(ping, 45000);
    // Refreshes the relative-time label every 15 seconds without a new ping.
    const labelTimer = setInterval(() => setTick((value) => value + 1), 15000);
    return () => {
      controller.abort();
      clearInterval(pingTimer);
      clearInterval(labelTimer);
    };
  }, []);

  // Footer status line: connecting, online with last-check age, or unreachable with last-check age.
  const statusLabel =
    apiOnline === null
      ? translate('Connecting to API…', 'له API سره نښلول…', 'در حال اتصال به API…')
      : apiOnline
        ? `${translate('API online', 'API فعال دی', 'API آنلاین است')} • ${formatCheckedAgo(checkedAt, translate)}`
        : `${translate('API unreachable', 'API نه دی په لاسرسي', 'API در دسترس نیست')} • ${formatCheckedAgo(checkedAt, translate)}`;

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar__brand">
          <BenawaLogo size="sm" className="sidebar__logo" />
          <div className="sidebar__brand-copy">
            <p className="sidebar__eyebrow">Bashper Khidmatuna</p>
            <p className="sidebar__title">{translate('Emergency Command', 'د بیړني قوماندې مرکز', 'مرکز فرمان اضطراری')}</p>
            <p className="sidebar__tagline">
              {translate('Kandahar • Mobile-first • Offline-ready', 'کندهار • موبایل لومړی • آفلاین چمتو', 'کندهار • موبایل‌محور • آماده آفلاین')}
            </p>
          </div>
        </div>
        <nav className="sidebar__nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <span className="sidebar__glyph" aria-hidden="true">
                {item.glyph}
              </span>
              <span>
                <span className="sidebar__label">{translate(...item.label)}</span>
                <span className="sidebar__caption">{translate(...item.caption)}</span>
              </span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="sidebar__footer">
        <p className="sidebar__footnote">{translate('Appearance', 'ښکاره بڼه', 'ظاهر')}</p>
        <ThemeToggle />
        <p className="sidebar__footnote">{translate('Languages / ژبې', 'ژبې / Languages', 'زبان‌ها / Languages')}</p>
        <div className="sidebar__language-grid">
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              className={`sidebar__language-chip ${language === item.code ? 'sidebar__language-chip--active' : ''}`}
              onClick={() => setLanguage(item.code)}
              aria-pressed={language === item.code}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="sidebar__developer">
          <p className="sidebar__footnote">{translate('Provider portal', 'د خدمت کوونکو پاڼه', 'پورتال ارائه‌دهنده')}</p>
          <a
            className="sidebar__developer-link"
            href={PROVIDER_APP_URL}
            target="_blank"
            rel="noreferrer"
          >
            {PROVIDER_APP_URL.replace(/^https:\/\//, '')}
          </a>
        </div>
        <div className="sidebar__developer">
          <p className="sidebar__footnote">{translate('Developer', 'جوړونکی', 'سازنده')}</p>
          <p className="sidebar__developer-name">{DEVELOPER_CONTACT.name}</p>
          <a
            className="sidebar__developer-link"
            href={DEVELOPER_CONTACT.portfolioUrl}
            target="_blank"
            rel="noreferrer"
          >
            {translate("Portfolio", "پورټفولیو", "نمونه کارها")}
          </a>
        </div>
        <p className={`sidebar__footnote ${apiOnline === false ? 'sidebar__footnote--alert' : ''}`}>
          {statusLabel}
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
