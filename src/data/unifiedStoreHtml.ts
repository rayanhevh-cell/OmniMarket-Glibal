import {
  INITIAL_FRAGRANCES,
  NOON_DEAL_PORTALS,
  type FragranceItem,
} from './noonShowcase';
import {
  INITIAL_PRODUCTS,
  LOCAL_DEPARTMENTS,
  type Product,
} from './products';

export function generateUnifiedProjectHtml(
  products: Product[] = INITIAL_PRODUCTS,
  fragrances: FragranceItem[] = INITIAL_FRAGRANCES,
): string {
  const validProducts = products.filter((p) => Boolean(p.imageUrl && p.imageUrl.trim()));
  const safeProducts = JSON.stringify(validProducts).replace(/</g, '\\u003c');
  const safeLocalDepts = JSON.stringify(LOCAL_DEPARTMENTS).replace(/</g, '\\u003c');
  const safeFragrances = JSON.stringify(
    fragrances.map((item) => ({
      ...item,
      imageUrl:
        item.imageUrl &&
        (item.imageUrl.startsWith('http') || item.imageUrl.startsWith('data:'))
          ? item.imageUrl
          : '',
    })),
  ).replace(/</g, '\\u003c');
  const safePortals = JSON.stringify(NOON_DEAL_PORTALS).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OmniMarket Global — السوق الشامل وعطور مميزة وعروض نون الكبرى</title>
  <meta name="description" content="سوق متكامل يجمع أفضل المنتجات المستوردة والمحلية مع قسم عطور مميزة وبوابات عروض نون الكبرى في الإمارات والسعودية." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg:#f8f8f7; --noon-bg:#faf8f5; --surface:#ffffff; --stone:#f3f1ed;
      --muted-bg:#f4f4f2; --border:#e5e5e3; --noon-border:#e5e3de;
      --ink:#18181b; --muted:#52525b; --subtle:#71717a;
      --accent:#ff9900; --accent-hover:#f59e0b; --price:#c2410c;
      --gold:#92400e; --green:#047857;
    }
    * { box-sizing:border-box; }
    html { scroll-behavior:smooth; overflow-x:hidden; }
    body { margin:0; background:var(--bg); color:var(--ink); font-family:"IBM Plex Sans Arabic",Arial,sans-serif; line-height:1.6; overflow-x:hidden; }
    h1,h2,h3 { font-family:"Cairo",Arial,sans-serif; margin:0; }
    a { color:inherit; text-decoration:none; }
    button,input,select,textarea { font:inherit; }
    .container { max-width:1200px; margin:0 auto; padding:0 16px; }
    .hidden { display:none !important; }

    /* Header & Switcher */
    .topbar { position:sticky; top:0; z-index:40; background:rgba(255,255,255,0.96); backdrop-filter:blur(6px); border-bottom:1px solid var(--border); }
    .topbar-inner { display:flex; align-items:center; justify-content:space-between; gap:12px; height:64px; }
    .brand-group { display:flex; align-items:center; gap:10px; min-width:0; }
    .menu-toggle { display:none; width:36px; height:36px; border-radius:8px; border:1px solid var(--border); background:#f8f8f7; color:var(--ink); cursor:pointer; font-size:18px; align-items:center; justify-content:center; flex-shrink:0; }
    .mobile-menu { display:none; border-top:1px solid var(--border); background:var(--surface); padding:12px 16px; }
    .mobile-menu.open { display:block; }
    .mobile-menu-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .mobile-menu-item { display:block; border:1px solid var(--border); border-radius:8px; background:#f8f8f7; padding:10px; font-size:12px; font-weight:700; text-align:center; color:var(--ink); cursor:pointer; }
    .brand { font-family:"Cairo",sans-serif; font-size:20px; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .nav { display:flex; align-items:center; gap:18px; font-size:14px; font-weight:500; color:var(--muted); }
    .nav a:hover, .nav a.active-link, .nav button:hover { color:var(--ink); text-decoration:underline; text-decoration-color:var(--accent); text-underline-offset:8px; text-decoration-thickness:2px; font-weight:600; }
    .nav-btn-link { border:0; background:transparent; padding:0; color:inherit; cursor:pointer; font-size:inherit; font-weight:inherit; }
    @media (max-width:860px) { .nav { display:none; } .menu-toggle { display:inline-flex; } }
    .fav-btn { display:inline-flex; align-items:center; gap:6px; min-height:38px; border:0; border-radius:8px; background:var(--ink); color:#fff; padding:8px 14px; font-size:13px; font-weight:700; cursor:pointer; white-space:nowrap; flex-shrink:0; }
    .fav-btn span.count { color:var(--accent); font-variant-numeric:tabular-nums; }

    .switcher-bar { background:var(--surface); border-bottom:1px solid var(--border); padding:10px 0; }
    .switcher-inner { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
    .switcher-tabs { display:inline-flex; align-items:center; gap:4px; background:#f4f4f2; border:1px solid var(--border); border-radius:8px; padding:4px; }
    .sw-btn { border:0; background:transparent; border-radius:6px; padding:7px 14px; font-size:13px; font-weight:700; color:var(--muted); cursor:pointer; white-space:nowrap; transition:background 0.15s,color 0.15s; text-align:center; }
    .sw-btn.active-noon { background:var(--ink); color:#fff; }
    .sw-btn.active-main { background:var(--surface); color:var(--ink); box-shadow:0 1px 2px rgba(0,0,0,0.06); }
    .switcher-note { font-size:12px; color:var(--subtle); }

    /* Shared Buttons */
    .btn-primary { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:42px; border:0; border-radius:8px; background:var(--accent); color:var(--ink); padding:0 20px; font-size:14px; font-weight:700; cursor:pointer; white-space:nowrap; }
    .btn-primary:hover { background:var(--accent-hover); }
    .btn-dark { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:42px; border:0; border-radius:8px; background:var(--ink); color:#fff; padding:0 20px; font-size:14px; font-weight:700; cursor:pointer; white-space:nowrap; }
    .btn-dark:hover { background:#27272a; }
    .btn-secondary { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:42px; border:1px solid #d4d4d8; border-radius:8px; background:var(--surface); color:var(--ink); padding:0 18px; font-size:14px; font-weight:600; cursor:pointer; white-space:nowrap; }
    .btn-secondary:hover { background:var(--muted-bg); }

    /* Noon Showcase View */
    .noon-wrap { background:var(--noon-bg); }
    .noon-hero { background:var(--surface); border-bottom:1px solid var(--noon-border); padding:44px 0; }
    .noon-hero-grid { display:grid; grid-template-columns:1.05fr 0.95fr; gap:32px; align-items:stretch; }
    @media (max-width:900px) { .noon-hero-grid { grid-template-columns:1fr; } }
    .noon-kicker { font-size:13px; color:var(--subtle); font-weight:500; margin-bottom:12px; }
    .noon-hero h1 { font-size:clamp(26px,4vw,42px); font-weight:800; line-height:1.25; }
    .noon-hero p { margin:14px 0 0; color:var(--muted); font-size:16px; max-width:580px; }
    .noon-actions { display:flex; flex-wrap:wrap; gap:12px; margin-top:26px; }
    .noon-visual { border-radius:14px; border:1px solid var(--noon-border); background:linear-gradient(135deg,#18181b 0%,#292524 60%,#451a03 100%); color:#fff; padding:32px; display:flex; flex-direction:column; justify-content:space-between; min-height:300px; }
    .noon-visual-title { font-family:"Cairo",sans-serif; font-size:26px; font-weight:800; line-height:1.3; }
    .noon-visual-sub { color:#d6d3d1; font-size:14px; margin-top:10px; }
    .noon-section { padding:48px 0; }
    .noon-sec-head { display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:16px; border-bottom:1px solid var(--noon-border); padding-bottom:16px; margin-bottom:26px; }
    .noon-sec-head h2 { font-size:clamp(22px,3vw,30px); font-weight:800; }
    .noon-sec-head p { margin:6px 0 0; color:var(--muted); font-size:15px; }
    .perfume-grid { display:flex; flex-direction:row; gap:20px; overflow-x:auto; padding-bottom:14px; scroll-snap-type:x mandatory; }
    .p-card { width:275px; flex-shrink:0; scroll-snap-align:start; background:var(--surface); border:1px solid var(--noon-border); border-radius:14px; overflow:hidden; display:flex; flex-direction:column; transition:transform 0.2s,box-shadow 0.2s; }
    .p-card:hover { transform:translateY(-2px); box-shadow:0 8px 20px rgba(0,0,0,0.06); }
    .p-media { aspect-ratio:4/3; background:#f6f4f0; border-bottom:1px solid #f0ede8; display:flex; align-items:center; justify-content:center; overflow:hidden; }
    .p-media img { width:100%; height:100%; object-fit:contain; background:#fff; padding:12px; }
    .p-body { padding:20px; display:flex; flex-direction:column; flex:1; }
    .p-kicker { font-size:12px; color:var(--subtle); font-weight:500; }
    .p-title { margin-top:6px; font-size:18px; font-weight:800; }
    .p-pricing { display:flex; flex-wrap:wrap; align-items:baseline; gap:8px; margin-top:8px; font-variant-numeric:tabular-nums; }
    .p-now { font-size:18px; font-weight:800; color:var(--gold); }
    .p-was { font-size:14px; color:var(--subtle); text-decoration:line-through; }
    .p-off { font-size:12px; font-weight:700; color:var(--green); }
    .p-desc { margin:10px 0 18px; font-size:14px; color:var(--muted); flex:1; }
    .p-actions { display:flex; gap:8px; border-top:1px solid #f0ede8; padding-top:14px; }
    .deals-band { background:var(--ink); color:#fff; border-top:1px solid #27272a; padding:52px 0; }
    .deals-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:22px; margin-top:26px; }
    .deal-card { background:#27272a; border:1px solid #3f3f46; border-radius:14px; padding:26px; display:flex; flex-direction:column; justify-content:space-between; }
    .deal-card p { color:#d4d4d8; font-size:14px; margin:10px 0 22px; }

    /* Main Store View */
    .hero { background:var(--surface); border-bottom:1px solid var(--border); padding:44px 0; }
    .hero-meta { display:flex; flex-wrap:wrap; gap:8px; font-size:13px; color:var(--subtle); margin-bottom:12px; }
    .hero h1 { font-size:clamp(26px,4vw,42px); font-weight:800; line-height:1.25; max-width:720px; }
    .hero p { margin:14px 0 0; max-width:650px; color:var(--muted); font-size:16px; }
    .hero-actions { display:flex; flex-wrap:wrap; gap:12px; margin-top:24px; }
    .dir-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:16px; margin-top:24px; }
    .dir-card { background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:18px; }
    .dir-head { display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #f0f0ee; padding-bottom:10px; margin-bottom:12px; }
    .dir-links { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:8px; }
    .dir-link { display:flex; align-items:center; justify-content:space-between; border:1px solid var(--border); border-radius:8px; padding:9px 12px; font-size:12px; font-weight:600; }
    .dir-link:hover { border-color:var(--accent); background:#fafafa; }
    .toolbar { margin-top:24px; background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:14px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
    .tabs { display:flex; flex-wrap:wrap; gap:4px; background:var(--muted-bg); padding:4px; border-radius:8px; }
    .tab-btn { border:0; background:transparent; border-radius:6px; padding:7px 14px; font-size:13px; font-weight:600; color:var(--muted); cursor:pointer; }
    .tab-btn.active { background:var(--surface); color:var(--ink); box-shadow:0 1px 2px rgba(0,0,0,0.06); }
    .controls { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
    .input, .select { height:38px; border:1px solid var(--border); border-radius:8px; background:#fafafa; padding:0 12px; font-size:13px; color:var(--ink); }
    .division { margin-top:30px; padding:26px 0; border-top:1px solid var(--border); }
    .division-banner { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:16px 20px; margin-bottom:24px; }
    .division-banner.local { border-color:#a7f3d0; }
    .section-block { margin-bottom:34px; }
    .section-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; border-bottom:1px solid var(--border); padding-bottom:10px; margin-bottom:18px; }
    .section-head h3 { font-size:20px; font-weight:800; }
    .section-sub { font-size:13px; color:var(--subtle); margin-top:2px; }
    .strip-nav { display:inline-flex; align-items:center; gap:6px; }
    .strip-arrow { width:34px; height:34px; border-radius:8px; border:1px solid var(--border); background:var(--surface); color:var(--ink); font-size:16px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; }
    .strip-arrow:hover { background:var(--muted-bg); }
    .product-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:20px; }
    .latest-row { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:20px; }
    .latest-arrows { display:none; }
    @media (max-width:1024px) {
      .latest-row { display:flex; flex-direction:row; gap:14px; overflow-x:auto; padding-bottom:12px; scroll-snap-type:x mandatory; }
      .latest-row .card { width:245px; flex-shrink:0; scroll-snap-align:start; }
      .latest-arrows { display:inline-flex; }
    }
    .strip-wrap { display:flex; flex-direction:row; gap:18px; overflow-x:auto; padding-bottom:12px; scroll-snap-type:x mandatory; }
    .strip-wrap .card { width:260px; flex-shrink:0; scroll-snap-align:start; }
    .about-band { border-top:1px solid var(--border); background:var(--surface); padding:38px 0; }
    .about-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:24px; }
    .about-item h3 { font-size:16px; font-weight:800; margin-bottom:6px; }
    .about-item p { margin:0; font-size:14px; color:var(--muted); }
    .card { display:flex; flex-direction:column; background:var(--surface); border:1px solid var(--border); border-radius:12px; overflow:hidden; transition:transform 0.2s,box-shadow 0.2s; }
    .card:hover { transform:translateY(-2px); box-shadow:0 8px 20px rgba(0,0,0,0.06); }
    .card-media { position:relative; aspect-ratio:4/3; background:var(--muted-bg); overflow:hidden; }
    .card-media img { width:100%; height:100%; display:block; filter:contrast(1.04) saturate(1.05); }
    .fit-contain { object-fit:contain; padding:6px; background:#ffffff; }
    .fit-cover { object-fit:cover; }
    .card-heart { position:absolute; top:10px; left:10px; width:34px; height:34px; border-radius:8px; border:1px solid var(--border); background:rgba(255,255,255,0.92); color:var(--muted); cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:15px; }
    .card-heart.saved { background:var(--ink); border-color:var(--ink); color:var(--accent); }
    .card-body { display:flex; flex-direction:column; flex:1; padding:16px; }
    .card-meta { font-size:12px; color:var(--subtle); }
    .card-meta .is-local { color:var(--green); font-weight:700; }
    .card-title { margin-top:6px; font-size:15px; font-weight:700; min-height:44px; }
    .card-price { margin:8px 0 0; font-size:18px; font-weight:800; color:var(--price); text-align:right; font-variant-numeric:tabular-nums; }
    .card-actions { display:flex; gap:8px; margin-top:auto; padding-top:12px; border-top:1px solid #f0f0ee; }
    .order-btn { flex:1; display:flex; align-items:center; justify-content:center; min-height:38px; border-radius:8px; background:var(--accent); color:var(--ink); font-size:13px; font-weight:700; }
    .view-btn { min-height:38px; border:1px solid var(--border); background:var(--surface); color:var(--ink); border-radius:8px; padding:0 12px; font-size:12px; font-weight:600; cursor:pointer; }
    .empty-slot { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; background:var(--surface); border:1px dashed #d4d4d8; border-radius:12px; padding:22px; }

    /* Modals & Drawer */
    .modal-backdrop { position:fixed; inset:0; z-index:50; background:rgba(0,0,0,0.52); display:none; align-items:center; justify-content:center; padding:14px; }
    .modal-backdrop.open { display:flex; }
    .modal { width:100%; max-width:560px; max-height:90vh; overflow-y:auto; background:var(--surface); border-radius:16px; border:1px solid var(--border); padding:20px; }
    .modal-head { display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:16px; }
    .drawer-backdrop { position:fixed; inset:0; z-index:50; background:rgba(0,0,0,0.45); display:none; justify-content:flex-end; }
    .drawer-backdrop.open { display:flex; }
    .drawer { width:100%; max-width:400px; height:100%; background:var(--surface); display:flex; flex-direction:column; padding:20px; overflow-y:auto; }
    .footer { border-top:1px solid var(--border); padding:28px 0; font-size:13px; color:var(--subtle); background:var(--surface); }
    .footer-inner { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; }
    .footer-links { display:flex; flex-wrap:wrap; align-items:center; gap:16px; }
    .footer-btn-link { border:0; background:transparent; padding:0; color:var(--ink); font-weight:600; cursor:pointer; font-size:13px; }
    .footer-btn-link:hover { text-decoration:underline; text-underline-offset:4px; }
    .field-label { display:block; font-size:13px; font-weight:700; color:var(--ink); margin-bottom:6px; }
    .field-control { width:100%; border:1px solid var(--border); border-radius:8px; background:#fafafa; padding:10px 12px; font-size:14px; color:var(--ink); }
    .field-control:focus { outline:none; border-color:var(--accent); background:#fff; }

    /* Mobile Phone Responsive Rules */
    @media (max-width:640px) {
      .topbar-inner { height:56px; }
      .brand { font-size:16px; }
      .switcher-tabs { width:100%; display:grid; grid-template-columns:1fr 1fr; }
      .sw-btn { padding:8px 6px; font-size:12px; }
      .switcher-note { display:none; }
      .hero, .noon-hero { padding:26px 0; }
      .hero-actions, .noon-actions { flex-direction:column; align-items:stretch; }
      .hero-actions a, .hero-actions button, .noon-actions a, .noon-actions button { width:100%; }
      .toolbar { padding:12px; }
      .tabs { width:100%; overflow-x:auto; flex-wrap:nowrap; }
      .tab-btn { white-space:nowrap; font-size:12px; padding:6px 10px; }
      .controls { width:100%; display:grid; grid-template-columns:1fr 1fr; gap:8px; }
      #search-input { grid-column:1 / -1; width:100%; }
      .controls .select { width:100%; }
      .deals-grid { grid-template-columns:1fr; }
      .footer-inner { flex-direction:column; text-align:center; }
      .footer-links { justify-content:center; }
      .p-card { width:250px; }
      .strip-wrap .card { width:245px; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <div class="brand-group">
        <button type="button" class="menu-toggle" id="mobile-menu-btn" aria-label="فتح القائمة">&#9776;</button>
        <a href="#top" dir="ltr" class="brand" id="brand-link">OmniMarket Global</a>
      </div>
      <nav class="nav" id="top-nav">
        <a href="#top" data-view-link="main" class="active-link">الرئيسية</a>
        <a href="#imported-market" data-view-link="main">المنتجات المستوردة</a>
        <a href="#local-market" id="nav-local-link" data-view-link="main" style="display:none;">المنتجات المحلية</a>
        <a href="#signature-perfumes" data-view-link="noon">عطور وعروض نون</a>
        <a href="#departments" data-view-link="main">الأقسام</a>
        <button type="button" class="nav-btn-link" id="nav-contact-btn">اتصل بنا</button>
      </nav>
      <button type="button" class="fav-btn" id="open-saved-btn">المفضلة <span class="count" id="saved-count">(0)</span></button>
    </div>
    <div class="mobile-menu" id="mobile-menu">
      <div class="mobile-menu-grid">
        <a href="#top" class="mobile-menu-item" data-mobile-view="main">الرئيسية</a>
        <a href="#imported-market" class="mobile-menu-item" data-mobile-view="main">المنتجات المستوردة</a>
        <a href="#signature-perfumes" class="mobile-menu-item" data-mobile-view="noon" style="background:#fff7ed;color:#92400e;">عطور وعروض نون</a>
        <a href="#departments" class="mobile-menu-item" data-mobile-view="main">الأقسام</a>
        <button type="button" class="mobile-menu-item" id="mobile-contact-btn">اتصل بنا</button>
        <button type="button" class="mobile-menu-item" id="mobile-privacy-btn">سياسة الخصوصية</button>
      </div>
    </div>
  </header>

  <div class="switcher-bar">
    <div class="container switcher-inner">
      <div class="switcher-tabs" role="tablist" aria-label="تبديل واجهة المتجر">
        <button type="button" class="sw-btn active-main" id="sw-main-btn">المتجر الرئيسي الشامل</button>
        <button type="button" class="sw-btn" id="sw-noon-btn">عطور وعروض نون</button>
      </div>
      <div class="switcher-note" id="switcher-note">السوق الشامل للمنتجات المستوردة والمحلية</div>
    </div>
  </div>

  <main id="top">
    <!-- VIEW 1 (DEFAULT): MAIN STORE (OmniMarket Global) -->
    <div id="view-main">
      <section class="hero">
        <div class="container">
          <div class="hero-meta" id="hero-meta"></div>
          <h1>السوق الشامل للمنتجات المحلية والمستوردة في مكان واحد</h1>
          <p>تشكيلة واسعة مقسّمة بوضوح بين المنتجات المستوردة العالمية والمنتجات المحلية الجزائرية مع أسعار شفافة بالدينار الجزائري وروابط طلب مباشرة.</p>
          <div class="hero-actions" id="hero-actions">
            <a href="#imported-market" class="btn-primary">تصفح المنتجات المستوردة</a>
            <a href="#local-market" class="btn-secondary" id="hero-local-btn" style="display:none;">قسم المنتجات المحلية</a>
            <button type="button" class="btn-dark" id="go-noon-hero-btn">عطور مميزة وعروض نون</button>
          </div>
        </div>
      </section>

      <section id="departments" class="container">
        <div class="dir-grid" id="directory-grid"></div>
        <div class="toolbar">
          <div class="tabs" id="origin-tabs"></div>
          <div class="controls">
            <input type="search" id="search-input" class="input" placeholder="ابحث عن منتج أو سعر..." />
            <select id="category-select" class="select">
              <option value="all">كل التصنيفات</option>
              <option value="apparel">ملابس وأحذية</option>
              <option value="electronics">إلكترونيات وهواتف</option>
              <option value="home">منزل ومطبخ</option>
              <option value="crafts">صناعات تقليدية</option>
              <option value="lifestyle">عناية ومختارات يومية</option>
            </select>
            <select id="sort-select" class="select">
              <option value="default">الترتيب الافتراضي</option>
              <option value="price-asc">السعر: الأقل أولاً</option>
              <option value="price-desc">السعر: الأعلى أولاً</option>
            </select>
          </div>
        </div>
      </section>

      <div id="catalog-root"></div>
    </div>

    <!-- VIEW 2: NOON SHOWCASE (Signature Perfumes & Daily Deals) -->
    <div id="view-noon" class="noon-wrap hidden">
      <section class="noon-hero">
        <div class="container noon-hero-grid">
          <div style="display:flex;flex-direction:column;justify-content:center;">
            <div class="noon-kicker">واجهة متجر مخصصة · <span dir="ltr">Signature Perfumes</span> · <span dir="ltr">Noon Daily Deals</span></div>
            <h1>عطور مميزة وعروض نون الكبرى في واجهة أنيقة ومتكاملة</h1>
            <p>قسم فاخر للعطور المختارة مع روابط مباشرة لأبرز العروض اليومية في متجر نون الإمارات ونون السعودية بأسلوب واضح وسهل التصفح.</p>
            <div class="noon-actions">
              <a href="#signature-perfumes" class="btn-dark">تصفح العطور المميزة</a>
              <a href="#daily-deals" class="btn-primary">عروض نون الكبرى</a>
              <button type="button" class="btn-secondary" id="go-main-hero-btn">الانتقال للمتجر الرئيسي</button>
            </div>
          </div>
          <div class="noon-visual">
            <div style="font-size:12px;color:#fbbf24;font-weight:700;" dir="ltr">SIGNATURE COLLECTION &amp; DAILY DEALS</div>
            <div>
              <div class="noon-visual-title">عطور مميزة وعروض نون اليومية</div>
              <p class="noon-visual-sub">روابط تسوق مباشرة، تسعير واضح مع نسب الخصم، وتوجيه مباشر لمتاجر نون الإمارات والسعودية.</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:#e7e5e4;">
              <span>عطور مختارة بعناية</span> · <span>عروض يومية متجددة</span>
            </div>
          </div>
        </div>
      </section>

      <section id="signature-perfumes" class="noon-section">
        <div class="container">
          <div class="noon-sec-head">
            <div>
              <div style="font-size:12px;font-weight:700;color:var(--gold);">قسم العطور الفاخرة</div>
              <h2>عطور مميزة / <span dir="ltr">Signature Perfumes</span></h2>
              <p>تشكيلة مختارة بعناية من أرقى العطور لتلائم كل المناسبات.</p>
            </div>
            <div class="strip-nav">
              <span id="perfume-count"></span>
              <button type="button" class="strip-arrow" data-strip-scroll="perfume-grid" data-dir="prev" aria-label="السابق">&#8250;</button>
              <button type="button" class="strip-arrow" data-strip-scroll="perfume-grid" data-dir="next" aria-label="التالي">&#8249;</button>
            </div>
          </div>
          <div class="perfume-grid" id="perfume-grid"></div>
        </div>
      </section>

      <section id="daily-deals" class="deals-band">
        <div class="container">
          <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;border-bottom:1px solid #27272a;padding-bottom:18px;">
            <div>
              <div style="font-size:12px;font-weight:700;color:var(--accent);">المتجر الشامل والعروض الكبرى</div>
              <h2 style="font-size:clamp(22px,3vw,30px);font-weight:800;margin-top:4px;">عروض نون الكبرى / <span dir="ltr">Daily Deals</span></h2>
              <p style="color:#d4d4d8;margin-top:8px;max-width:650px;">تصفح آلاف المنتجات والعروض اليومية الحصرية بأفضل الأسعار.</p>
            </div>
            <button type="button" class="btn-secondary" style="background:#27272a;border-color:#3f3f46;color:#fff;" id="go-main-deals-btn">العودة إلى المتجر الرئيسي</button>
          </div>
          <div class="deals-grid" id="deals-grid"></div>
        </div>
      </section>
    </div>
    <section class="about-band" aria-label="مميزات المتجر">
      <div class="container about-grid">
        <div class="about-item">
          <h3>محلي ومستورد تحت سقف واحد</h3>
          <p>تقسيم واضح بين السلع المستوردة العالمية والمنتجات المحلية الجزائرية وعروض نون المختارة في منصة واحدة.</p>
        </div>
        <div class="about-item">
          <h3>أسعار واضحة بالدينار الجزائري</h3>
          <p>نعرض جميع الأسعار بشكل شفاف بالدينار الجزائري (DA) لتسهيل المقارنة واختيار الأنسب لميزانيتك.</p>
        </div>
        <div class="about-item">
          <h3>روابط طلب مباشرة وموثوقة</h3>
          <p>ينقلك زر الطلب مباشرة إلى صفحة المنتج الرسمية لدى المتجر العالمي أو المورد المعتمد.</p>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <div><strong dir="ltr" style="color:var(--ink);">OmniMarket Global</strong> · السوق الشامل والعطور المختارة</div>
      <div class="footer-links">
        <a href="#imported-market" id="footer-main-link">المتجر الشامل</a>
        <a href="#signature-perfumes" id="footer-noon-link">عطور وعروض نون</a>
        <button type="button" class="footer-btn-link" id="footer-privacy-btn">سياسة الخصوصية</button>
        <button type="button" class="footer-btn-link" id="footer-contact-btn" style="color:var(--price);">اتصل بنا</button>
      </div>
    </div>
  </footer>

  <!-- Quick View Modal -->
  <div class="modal-backdrop" id="quick-modal">
    <div class="modal" id="quick-modal-body"></div>
  </div>

  <!-- Privacy Policy Modal -->
  <div class="modal-backdrop" id="privacy-modal">
    <div class="modal">
      <div class="modal-head">
        <h3>سياسة الخصوصية</h3>
        <button type="button" class="view-btn" id="close-privacy-btn">إغلاق</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;font-size:14px;color:var(--muted);">
        <p style="margin:0;">نحن في <strong dir="ltr" style="color:var(--ink);">OmniMarket Global</strong> نحترم خصوصية زوارنا ونلتزم بحماية بياناتهم الشخصية.</p>
        <div style="background:#f8f8f7;border:1px solid var(--border);border-radius:10px;padding:12px;">
          <strong style="color:var(--ink);display:block;margin-bottom:4px;">1. البيانات التي نجمعها</strong>
          عند مراسلتنا عبر نموذج «اتصل بنا»، نجمع فقط الاسم والبريد الإلكتروني والرسالة للرد على استفسارك. كما تُحفظ قائمة «المفضلة» محلياً على جهازك فقط.
        </div>
        <div style="background:#f8f8f7;border:1px solid var(--border);border-radius:10px;padding:12px;">
          <strong style="color:var(--ink);display:block;margin-bottom:4px;">2. استخدام المعلومات</strong>
          تُستخدم معلومات التواصل للرد على الزبائن فقط، ولا نبيع أو نشارك بياناتك مع أي أطراف خارجية.
        </div>
        <div style="background:#f8f8f7;border:1px solid var(--border);border-radius:10px;padding:12px;">
          <strong style="color:var(--ink);display:block;margin-bottom:4px;">3. روابط المتاجر الخارجية</strong>
          عند الضغط على روابط الشراء («اطلب الآن» أو «شراء العطر الآن»)، تنتقل إلى المتجر الرسمي المعني وتخضع عملية الشراء لسياساته.
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;border-top:1px solid var(--border);padding-top:14px;">
        <button type="button" class="btn-primary" id="privacy-to-contact-btn">اتصل بنا</button>
        <button type="button" class="btn-secondary" id="close-privacy-btn-2">إغلاق</button>
      </div>
    </div>
  </div>

  <!-- Contact Us Modal -->
  <div class="modal-backdrop" id="contact-modal">
    <div class="modal">
      <div class="modal-head">
        <h3>اتصل بنا</h3>
        <button type="button" class="view-btn" id="close-contact-btn">إغلاق</button>
      </div>
      <form id="contact-form" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label for="c-name" class="field-label">الاسم الكامل</label>
          <input id="c-name" type="text" required class="field-control" placeholder="اكتب اسمك هنا..." />
        </div>
        <div>
          <label for="c-email" class="field-label">البريد الإلكتروني</label>
          <input id="c-email" type="email" dir="ltr" required class="field-control" style="text-align:left;" placeholder="name@example.com" />
        </div>
        <div>
          <label for="c-msg" class="field-label">الرسالة</label>
          <textarea id="c-msg" rows="4" required class="field-control" placeholder="اكتب استفسارك أو رسالتك..."></textarea>
        </div>
        <div id="contact-feedback" style="font-size:13px;display:none;"></div>
        <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px;">
          <button type="button" class="btn-secondary" id="cancel-contact-btn">إلغلاق</button>
          <button type="submit" class="btn-dark" id="submit-contact-btn">إرسال الرسالة</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Saved Favorites Drawer -->
  <div class="drawer-backdrop" id="saved-drawer">
    <div class="drawer">
      <div class="modal-head">
        <h3>قائمة المفضلة</h3>
        <button type="button" class="view-btn" id="close-saved-btn">إغلاق</button>
      </div>
      <div id="saved-list" style="display:flex;flex-direction:column;gap:12px;flex:1;"></div>
    </div>
  </div>

  <script>
    (function () {
      var products = ${safeProducts}.filter(function (p) { return Boolean(p && p.imageUrl && String(p.imageUrl).trim()); });
      var LOCAL_DEPTS = ${safeLocalDepts};
      var fragrances = ${safeFragrances};
      var NOON_PORTALS = ${safePortals};

      var SAVED_KEY = 'omnimarket_unified_saved_v1';

      var SECTION_LABELS = {
        'latest': 'Comfort & Style',
        'featured': 'Touch of Style',
        'more': 'T-Shirts Hub',
        'extra': 'Tech & Gadgets',
        'local-fashion': 'أزياء وأحذية محلية',
        'local-home': 'إلكترونيات ومنزل محلي',
        'local-crafts': 'صناعات تقليدية',
        'local-daily': 'مستلزمات يومية محلية'
      };

      function esc(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function loadSaved() {
        try {
          var raw = localStorage.getItem(SAVED_KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
          }
        } catch (e) {}
        return [];
      }

      var savedIds = loadSaved();
      var activeView = (window.location.hash === '#signature-perfumes' || window.location.hash === '#daily-deals') ? 'noon' : 'main';
      var state = { origin: 'all', category: 'all', sort: 'default', search: '' };

      function setView(view, targetSelector) {
        activeView = view === 'noon' ? 'noon' : 'main';
        document.getElementById('view-main').classList.toggle('hidden', activeView !== 'main');
        document.getElementById('view-noon').classList.toggle('hidden', activeView !== 'noon');
        var swMain = document.getElementById('sw-main-btn');
        var swNoon = document.getElementById('sw-noon-btn');
        swMain.className = 'sw-btn' + (activeView === 'main' ? ' active-main' : '');
        swNoon.className = 'sw-btn' + (activeView === 'noon' ? ' active-noon' : '');
        var navLinks = document.querySelectorAll('#top-nav a[data-view-link]');
        navLinks.forEach(function (el) {
          var isMainHome = el.getAttribute('href') === '#top';
          var isNoonLink = el.getAttribute('data-view-link') === 'noon';
          el.classList.toggle('active-link', (activeView === 'main' && isMainHome) || (activeView === 'noon' && isNoonLink));
        });
        document.getElementById('switcher-note').textContent = activeView === 'main'
          ? 'السوق الشامل للمنتجات المستوردة والمحلية'
          : 'واجهة مخصصة: عطور مميزة وبوابات عروض نون الكبرى';
        if (targetSelector && targetSelector !== '#top') {
          var targetEl = document.querySelector(targetSelector);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function renderNoon() {
        var bottleSvg = '<svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="#92400e" stroke-width="1.4"><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M8 7h8l1.5 3.5V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-8.5L8 7z"/><path d="M9.5 13h5"/></svg>';

        var pHtml = fragrances.map(function (item) {
          var pricingHtml = '';
          if (item.priceLabel || item.originalPriceLabel || item.discountLabel) {
            pricingHtml = '<div class="p-pricing">' +
              (item.priceLabel ? '<span class="p-now" dir="ltr">' + esc(item.priceLabel) + '</span>' : '') +
              (item.originalPriceLabel ? '<span class="p-was" dir="ltr">' + esc(item.originalPriceLabel) + '</span>' : '') +
              ((item.priceLabel || item.originalPriceLabel) && item.discountLabel ? '<span aria-hidden="true" style="color:#a1a1aa;">·</span>' : '') +
              (item.discountLabel ? '<span class="p-off">' + esc(item.discountLabel) + '</span>' : '') +
            '</div>';
          }
          return '<article class="p-card">' +
            '<div class="p-media"><a href="' + esc(item.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">' +
              (item.imageUrl ? '<img src="' + esc(item.imageUrl) + '" alt="' + esc(item.title) + '" referrerpolicy="no-referrer" />' : bottleSvg) +
            '</a></div>' +
            '<div class="p-body">' +
              '<div class="p-kicker">عطور مميزة · <span dir="ltr">Signature Perfumes</span></div>' +
              '<h3 class="p-title">' + esc(item.title) + '</h3>' +
              pricingHtml +
              '<p class="p-desc">' + esc(item.subtitle) + '</p>' +
              '<div class="p-actions">' +
                '<a href="' + esc(item.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-dark" style="flex:1;">شراء العطر الآن</a>' +
              '</div>' +
            '</div>' +
          '</article>';
        }).join('');
        document.getElementById('perfume-grid').innerHTML = pHtml;
        var pCountEl = document.getElementById('perfume-count');
        if (pCountEl) pCountEl.textContent = fragrances.length + ' عطور';

        document.getElementById('deals-grid').innerHTML = NOON_PORTALS.map(function (p, idx) {
          return '<article class="deal-card">' +
            '<div>' +
              '<div style="font-size:12px;color:#a1a1aa;margin-bottom:6px;">' + esc(p.regionLabel) + '</div>' +
              '<h3 style="font-size:21px;font-weight:800;">' + esc(p.title) + '</h3>' +
              '<p>' + esc(p.subtitle) + '</p>' +
            '</div>' +
            '<div style="border-top:1px solid #3f3f46;padding-top:16px;">' +
              '<a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" class="' + (idx === 0 ? 'btn-primary' : 'btn-secondary') + '" style="width:100%;">' + esc(p.ctaLabel) + '</a>' +
            '</div>' +
          '</article>';
        }).join('');
      }

      function renderCard(p) {
        var isSaved = savedIds.indexOf(p.id) !== -1;
        var originText = p.origin === 'local' ? '<span class="is-local">منتج محلي</span>' : 'مستورد';
        var secText = SECTION_LABELS[p.section] || p.categoryLabel || '';
        var priceText = p.priceDa > 0 ? p.priceFormatted : 'السعر على صفحة المنتج';
        var secPriceHtml = p.secondaryPrice
          ? '<span dir="ltr" style="font-size:12px;font-weight:600;color:#71717a;">(' + esc(p.secondaryPrice) + ')</span>'
          : '';
        var imgHtml = '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.title) + '" loading="lazy" referrerpolicy="no-referrer" class="' + (p.imageFit === 'cover' ? 'fit-cover' : 'fit-contain') + '" />';

        return '<article class="card">' +
          '<div class="card-media">' +
            '<a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer">' + imgHtml + '</a>' +
            '<button type="button" class="card-heart ' + (isSaved ? 'saved' : '') + '" data-save="' + esc(p.id) + '" aria-label="حفظ في المفضلة">&#9829;</button>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="card-meta">' + originText + ' · ' + esc(secText) + '</div>' +
            '<h3 class="card-title">' + esc(p.title) + '</h3>' +
            '<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:8px;">' +
              '<p class="card-price" style="margin:0;" dir="' + (p.priceDa > 0 ? 'ltr' : 'rtl') + '">' + esc(priceText) + '</p>' +
              secPriceHtml +
            '</div>' +
            '<div class="card-actions">' +
              '<a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="order-btn">اطلب الآن</a>' +
              '<button type="button" class="view-btn" data-view="' + esc(p.id) + '">معاينة</button>' +
            '</div>' +
          '</div>' +
        '</article>';
      }

      function renderMain() {
        var imported = products.filter(function (p) { return p.origin !== 'local'; });
        var local = products.filter(function (p) { return p.origin === 'local'; });
        if (local.length === 0 && state.origin === 'local') state.origin = 'all';

        document.getElementById('saved-count').textContent = '(' + savedIds.length + ')';
        document.getElementById('nav-local-link').style.display = local.length > 0 ? '' : 'none';
        document.getElementById('hero-local-btn').style.display = local.length > 0 ? '' : 'none';
        document.getElementById('hero-meta').innerHTML =
          '<span>سوق شامل ومتكامل</span> · <span>' + imported.length + ' منتج مستورد</span>' +
          (local.length > 0 ? ' · <span>' + local.length + ' منتج محلي</span>' : '') +
          ' · <span>' + products.length + ' إجمالي</span>';

        var tabsHtml = '<button type="button" class="tab-btn ' + (state.origin === 'all' ? 'active' : '') + '" data-origin="all">كل المنتجات (' + products.length + ')</button>' +
          '<button type="button" class="tab-btn ' + (state.origin === 'imported' ? 'active' : '') + '" data-origin="imported">المنتجات المستوردة (' + imported.length + ')</button>';
        if (local.length > 0) {
          tabsHtml += '<button type="button" class="tab-btn ' + (state.origin === 'local' ? 'active' : '') + '" data-origin="local">المنتجات المحلية (' + local.length + ')</button>';
        }
        document.getElementById('origin-tabs').innerHTML = tabsHtml;

        var latest = imported.filter(function (p) { return p.section === 'latest'; });
        var featured = imported.filter(function (p) { return p.section === 'featured'; });
        var more = imported.filter(function (p) { return p.section === 'more'; });
        var extra = imported.filter(function (p) { return p.section === 'extra'; });

        var importedLinksHtml = '';
        if (latest.length > 0) importedLinksHtml += '<a href="#latest-products" class="dir-link"><span>Comfort & Style</span><span>' + latest.length + '</span></a>';
        if (featured.length > 0) importedLinksHtml += '<a href="#featured-products" class="dir-link"><span>Touch of Style</span><span>' + featured.length + '</span></a>';
        if (more.length > 0) importedLinksHtml += '<a href="#more-products" class="dir-link"><span>T-Shirts Hub</span><span>' + more.length + '</span></a>';
        if (extra.length > 0) importedLinksHtml += '<a href="#extra-products" class="dir-link"><span>Tech & Gadgets</span><span>' + extra.length + '</span></a>';

        var dirHtml = '<div class="dir-card"><div class="dir-head"><h3>المنتجات المستوردة</h3><strong>' + imported.length + ' منتج</strong></div><div class="dir-links">' + importedLinksHtml + '</div></div>';
        if (local.length > 0) {
          var localDirLinks = LOCAL_DEPTS.map(function (d) {
            var c = local.filter(function (p) { return p.section === d.section; }).length;
            return c ? '<a href="#' + d.section + '" class="dir-link"><span>' + esc(d.title) + '</span><span>' + c + '</span></a>' : '';
          }).join('');
          dirHtml += '<div class="dir-card"><div class="dir-head"><h3>المنتجات المحلية (الجزائر)</h3><strong style="color:var(--green)">' + local.length + ' منتج</strong></div><div class="dir-links">' + localDirLinks + '</div></div>';
        }
        document.getElementById('directory-grid').innerHTML = dirHtml;

        var q = state.search.trim().toLowerCase();
        var filtered = products.filter(function (p) {
          if (state.origin !== 'all' && p.origin !== state.origin) return false;
          if (state.category !== 'all' && p.category !== state.category) return false;
          if (!q) return true;
          return (p.title + ' ' + p.priceFormatted + ' ' + p.categoryLabel).toLowerCase().indexOf(q) !== -1;
        });

        if (state.sort === 'price-asc') filtered.sort(function (a, b) { return a.priceDa - b.priceDa; });
        else if (state.sort === 'price-desc') filtered.sort(function (a, b) { return b.priceDa - a.priceDa; });

        var isFullView = state.origin === 'all' && state.category === 'all' && state.sort === 'default' && !q;
        var root = document.getElementById('catalog-root');

        if (!isFullView) {
          root.innerHTML = '<section class="container division">' +
            '<div class="section-head"><h3>نتائج البحث والتصفية (' + filtered.length + ')</h3></div>' +
            (filtered.length ? '<div class="product-grid">' + filtered.map(renderCard).join('') + '</div>' : '<div class="empty-slot"><div><strong>لا توجد منتجات مطابقة حالياً</strong></div></div>') +
          '</section>';
          return;
        }

        var importedBlocks = '';
        if (latest.length > 0) importedBlocks += '<div id="latest-products" class="section-block"><div class="section-head"><div><h3>Comfort & Style</h3><div class="section-sub">أول أربعة منتجات مختارة في سطر واحد</div></div><div class="strip-nav"><span>' + latest.length + ' منتجات</span><div class="latest-arrows" style="gap:6px;"><button type="button" class="strip-arrow" data-strip-scroll="latest-strip" data-dir="prev" aria-label="السابق">&#8250;</button><button type="button" class="strip-arrow" data-strip-scroll="latest-strip" data-dir="next" aria-label="التالي">&#8249;</button></div></div></div><div id="latest-strip" class="latest-row">' + latest.map(renderCard).join('') + '</div></div>';
        if (featured.length > 0) importedBlocks += '<div id="featured-products" class="section-block"><div class="section-head"><h3>Touch of Style</h3><div class="strip-nav"><span>' + featured.length + ' منتجات</span><button type="button" class="strip-arrow" data-strip-scroll="featured-strip" data-dir="prev" aria-label="السابق">&#8250;</button><button type="button" class="strip-arrow" data-strip-scroll="featured-strip" data-dir="next" aria-label="التالي">&#8249;</button></div></div><div id="featured-strip" class="strip-wrap">' + featured.map(renderCard).join('') + '</div></div>';
        if (more.length > 0) importedBlocks += '<div id="more-products" class="section-block"><div class="section-head"><h3>T-Shirts Hub</h3><div class="strip-nav"><span>' + more.length + ' منتجات</span><button type="button" class="strip-arrow" data-strip-scroll="more-strip" data-dir="prev" aria-label="السابق">&#8250;</button><button type="button" class="strip-arrow" data-strip-scroll="more-strip" data-dir="next" aria-label="التالي">&#8249;</button></div></div><div id="more-strip" class="strip-wrap">' + more.map(renderCard).join('') + '</div></div>';
        if (extra.length > 0) importedBlocks += '<div id="extra-products" class="section-block"><div class="section-head"><h3>Tech & Gadgets</h3><div class="strip-nav"><span>' + extra.length + ' منتجات</span><button type="button" class="strip-arrow" data-strip-scroll="extra-strip" data-dir="prev" aria-label="السابق">&#8250;</button><button type="button" class="strip-arrow" data-strip-scroll="extra-strip" data-dir="next" aria-label="التالي">&#8249;</button></div></div><div id="extra-strip" class="strip-wrap">' + extra.map(renderCard).join('') + '</div></div>';

        var htmlOut = '<section id="imported-market" class="division"><div class="container">' +
          '<div class="division-banner"><div><h2>المنتجات المستوردة</h2><div class="section-sub">عروض عالمية مختارة بروابط طلب مباشرة</div></div><strong>' + imported.length + ' منتج مستورد</strong></div>' +
          importedBlocks + '</div></section>';

        if (local.length > 0) {
          var localBlocks = LOCAL_DEPTS.map(function (d) {
            var items = local.filter(function (p) { return p.section === d.section; });
            if (!items.length) return '';
            return '<div id="' + d.section + '" class="section-block"><div class="section-head"><div><h3>' + esc(d.title) + '</h3><div class="section-sub">' + esc(d.subtitle) + '</div></div><span>' + items.length + ' منتج</span></div><div class="product-grid">' + items.map(renderCard).join('') + '</div></div>';
          }).join('');
          htmlOut += '<section id="local-market" class="division"><div class="container"><div class="division-banner local"><div><h2>المنتجات المحلية (السوق الجزائري)</h2><div class="section-sub">تشكيلة مختارة من المنتجات المحلية الجزائرية</div></div><strong>' + local.length + ' منتج محلي</strong></div>' + localBlocks + '</div></section>';
        }
        root.innerHTML = htmlOut;
      }

      function renderSavedDrawer() {
        var list = document.getElementById('saved-list');
        var items = products.filter(function (p) { return savedIds.indexOf(p.id) !== -1; });
        if (!items.length) { list.innerHTML = '<p style="color:#71717a;font-size:14px;">قائمة المفضلة فارغة حالياً.</p>'; return; }
        list.innerHTML = items.map(function (p) {
          return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #e5e5e3;border-radius:10px;padding:10px;">' +
            '<div><div style="font-weight:700;font-size:14px;">' + esc(p.title) + '</div><div style="color:#c2410c;font-weight:700;font-size:13px;" dir="ltr">' + esc(p.priceFormatted) + '</div></div>' +
            '<div style="display:flex;gap:6px;"><a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-primary" style="min-height:34px;padding:0 12px;font-size:12px;">اطلب</a><button type="button" class="view-btn" data-save="' + esc(p.id) + '">حذف</button></div>' +
          '</div>';
        }).join('');
      }

      document.getElementById('sw-main-btn').onclick = function () { setView('main'); };
      document.getElementById('sw-noon-btn').onclick = function () { setView('noon'); };
      document.getElementById('go-noon-hero-btn').onclick = function () { setView('noon'); };
      document.getElementById('go-main-hero-btn').onclick = function () { setView('main'); };
      document.getElementById('go-main-deals-btn').onclick = function () { setView('main'); };
      document.getElementById('brand-link').onclick = function (e) { e.preventDefault(); setView('main', '#top'); };
      document.getElementById('footer-noon-link').onclick = function (e) { e.preventDefault(); setView('noon', '#signature-perfumes'); };
      document.getElementById('footer-main-link').onclick = function (e) { e.preventDefault(); setView('main', '#imported-market'); };

      document.getElementById('top-nav').addEventListener('click', function (e) {
        var a = e.target.closest('[data-view-link]');
        if (!a) return;
        e.preventDefault();
        setView(a.getAttribute('data-view-link'), a.getAttribute('href'));
      });

      document.getElementById('origin-tabs').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-origin]');
        if (!btn) return;
        state.origin = btn.getAttribute('data-origin');
        renderMain();
      });

      document.getElementById('search-input').addEventListener('input', function (e) { state.search = e.target.value; renderMain(); });
      document.getElementById('category-select').addEventListener('change', function (e) { state.category = e.target.value; renderMain(); });
      document.getElementById('sort-select').addEventListener('change', function (e) { state.sort = e.target.value; renderMain(); });

      document.addEventListener('click', function (e) {
        var stripBtn = e.target.closest('[data-strip-scroll]');
        if (stripBtn) {
          var targetStrip = document.getElementById(stripBtn.getAttribute('data-strip-scroll'));
          var dir = stripBtn.getAttribute('data-dir');
          if (targetStrip) targetStrip.scrollBy({ left: dir === 'next' ? -300 : 300, behavior: 'smooth' });
          return;
        }
        var saveBtn = e.target.closest('[data-save]');
        if (saveBtn) {
          var sid = saveBtn.getAttribute('data-save');
          var idx = savedIds.indexOf(sid);
          if (idx === -1) savedIds.push(sid); else savedIds.splice(idx, 1);
          try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds)); } catch (err) {}
          renderMain();
          renderSavedDrawer();
          return;
        }
        var viewBtn = e.target.closest('[data-view]');
        if (viewBtn) {
          var p = products.find(function (x) { return x.id === viewBtn.getAttribute('data-view'); });
          if (!p) return;
          document.getElementById('quick-modal-body').innerHTML =
            '<div class="modal-head"><h3>' + esc(p.title) + '</h3><button type="button" class="view-btn" id="close-quick-btn">إغلاق</button></div>' +
            '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.title) + '" referrerpolicy="no-referrer" style="width:100%;max-height:260px;object-fit:contain;background:#f4f4f2;border-radius:10px;margin-bottom:14px;" />' +
            '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:6px 0;"><p style="color:#c2410c;font-size:20px;font-weight:800;margin:0;" dir="' + (p.priceDa > 0 ? 'ltr' : 'rtl') + '">' + esc(p.priceDa > 0 ? p.priceFormatted : 'السعر متوفر في صفحة الطلب المباشر') + '</p>' +
            (p.secondaryPrice ? '<span style="color:#71717a;font-size:14px;font-weight:600;" dir="ltr">(' + esc(p.secondaryPrice) + ')</span>' : '') + '</div>' +
            '<p style="font-size:14px;color:#52525b;">' + esc(p.description) + '</p>' +
            '<div style="display:flex;gap:10px;margin-top:16px;"><a href="' + esc(p.affiliateUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-primary" style="flex:1;">اطلب الآن عبر الرابط المباشر</a></div>';
          document.getElementById('quick-modal').classList.add('open');
          document.getElementById('close-quick-btn').onclick = function () { document.getElementById('quick-modal').classList.remove('open'); };
        }
      });

      document.getElementById('open-saved-btn').onclick = function () { renderSavedDrawer(); document.getElementById('saved-drawer').classList.add('open'); };
      document.getElementById('close-saved-btn').onclick = function () { document.getElementById('saved-drawer').classList.remove('open'); };
      document.getElementById('quick-modal').onclick = function (e) { if (e.target.id === 'quick-modal') this.classList.remove('open'); };
      document.getElementById('saved-drawer').onclick = function (e) { if (e.target.id === 'saved-drawer') this.classList.remove('open'); };

      /* Mobile Menu + Privacy & Contact Modals */
      var mobileMenu = document.getElementById('mobile-menu');
      document.getElementById('mobile-menu-btn').onclick = function () { mobileMenu.classList.toggle('open'); };
      mobileMenu.addEventListener('click', function (e) {
        var link = e.target.closest('[data-mobile-view]');
        if (!link) return;
        e.preventDefault();
        mobileMenu.classList.remove('open');
        setView(link.getAttribute('data-mobile-view'), link.getAttribute('href'));
      });

      function openPrivacy() { document.getElementById('privacy-modal').classList.add('open'); }
      function closePrivacy() { document.getElementById('privacy-modal').classList.remove('open'); }
      function openContact() { document.getElementById('contact-modal').classList.add('open'); }
      function closeContact() { document.getElementById('contact-modal').classList.remove('open'); }

      document.getElementById('footer-privacy-btn').onclick = openPrivacy;
      document.getElementById('mobile-privacy-btn').onclick = function () { mobileMenu.classList.remove('open'); openPrivacy(); };
      document.getElementById('close-privacy-btn').onclick = closePrivacy;
      document.getElementById('close-privacy-btn-2').onclick = closePrivacy;
      document.getElementById('privacy-to-contact-btn').onclick = function () { closePrivacy(); openContact(); };
      document.getElementById('privacy-modal').onclick = function (e) { if (e.target.id === 'privacy-modal') closePrivacy(); };

      document.getElementById('footer-contact-btn').onclick = openContact;
      document.getElementById('nav-contact-btn').onclick = openContact;
      document.getElementById('mobile-contact-btn').onclick = function () { mobileMenu.classList.remove('open'); openContact(); };
      document.getElementById('close-contact-btn').onclick = closeContact;
      document.getElementById('cancel-contact-btn').onclick = closeContact;
      document.getElementById('contact-modal').onclick = function (e) { if (e.target.id === 'contact-modal') closeContact(); };

      document.getElementById('contact-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var cName = document.getElementById('c-name').value.trim();
        var cEmail = document.getElementById('c-email').value.trim();
        var cMsg = document.getElementById('c-msg').value.trim();
        var fb = document.getElementById('contact-feedback');
        var btn = document.getElementById('submit-contact-btn');
        if (!cName || !cEmail || !cMsg) return;
        btn.disabled = true;
        btn.textContent = 'جاري الإرسال...';
        fb.style.display = 'none';
        fetch('https://formsubmit.co/ajax/rayanhevh@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name: cName,
            email: cEmail,
            message: cMsg,
            _replyto: cEmail,
            _subject: 'رسالة جديدة من ' + cName + ' — OmniMarket Global',
            _template: 'table'
          })
        }).then(function (r) {
          if (!r.ok) throw new Error('Failed');
          fb.style.display = 'block';
          fb.style.color = '#047857';
          fb.innerHTML = '<strong>تم إرسال رسالتك بنجاح!</strong> سيتم التواصل معك قريباً.';
          document.getElementById('contact-form').reset();
        }).catch(function () {
          var mailHref = 'mailto:rayanhevh@gmail.com?subject=' + encodeURIComponent('رسالة من ' + cName) + '&body=' + encodeURIComponent('الاسم: ' + cName + '\\nالبريد: ' + cEmail + '\\n\\n' + cMsg);
          fb.style.display = 'block';
          fb.style.color = '#b91c1c';
          fb.innerHTML = 'تعذر الإرسال التلقائي حالياً. <a href="' + mailHref + '" style="text-decoration:underline;font-weight:700;">اضغط هنا للإرسال عبر البريد المباشر</a>';
        }).finally(function () {
          btn.disabled = false;
          btn.textContent = 'إرسال الرسالة';
        });
      });

      renderNoon();
      renderMain();
      if (activeView === 'noon') setView('noon', window.location.hash);
    })();
  </script>
</body>
</html>`;
}
