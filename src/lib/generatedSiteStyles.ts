export const generatedSiteStyles = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { margin: 0; min-width: 0; background: #f7f3ec; }
  body, button, input, textarea, select { font-family: Arial, Helvetica, sans-serif; }
  img { display: block; max-width: 100%; }
  a { color: inherit; text-decoration: none; }
  button, a { -webkit-tap-highlight-color: transparent; }
  :focus-visible { outline: 3px solid var(--site-accent, #a94f4f); outline-offset: 4px; }
  .generated-site {
    --site-accent: #a94f4f;
    --site-deep: #703232;
    --site-soft: #f4e7e4;
    --site-ink: #14232e;
    --site-muted: #5d6972;
    --site-paper: #f7f3ec;
    --site-white: #fffdf9;
    min-width: 0;
    max-width: 100%;
    min-height: 100vh;
    overflow-wrap: anywhere;
    color: var(--site-ink);
    background: var(--site-paper);
    font-family: Arial, Helvetica, sans-serif;
    line-height: 1.65;
    -webkit-font-smoothing: antialiased;
  }
  .generated-site h1, .generated-site h2, .generated-site h3, .generated-site p { margin-top: 0; }
  .generated-site h1, .generated-site h2, .generated-site h3 { text-wrap: balance; }
  .generated-site p { text-wrap: pretty; }
  .gs-shell { width: min(1180px, calc(100% - 64px)); margin-inline: auto; }
  .gs-nav { position: sticky; top: 0; z-index: 8; border-bottom: 1px solid rgba(20,35,46,.12); background: rgba(255,253,249,.92); backdrop-filter: blur(16px); }
  .gs-nav__inner { position: relative; min-width: 0; min-height: 82px; display: flex; align-items: center; justify-content: space-between; gap: 28px; }
  .gs-brand { display: inline-flex; flex: 1 1 auto; min-width: 0; align-items: center; gap: 12px; }
  .gs-brand > span:last-child { min-width: 0; }
  .gs-brand__mark { width: 42px; height: 42px; display: grid; place-items: center; flex: 0 0 42px; border-radius: 50%; color: var(--site-on-deep); background: var(--site-deep); font-family: Georgia, serif; font-size: 1.05rem; }
  .gs-brand strong, .gs-brand small { display: block; overflow-wrap: anywhere; }
  .gs-brand strong { font-size: .78rem; letter-spacing: .06em; }
  .gs-brand small { margin-top: 2px; color: var(--site-muted); font-size: .58rem; letter-spacing: .08em; text-transform: uppercase; }
  .gs-nav__links { display: flex; align-items: center; gap: 28px; font-size: .76rem; font-weight: 700; }
  .gs-nav__cta, .gs-button { display: inline-flex; min-width: 0; min-height: 48px; max-width: 100%; align-items: center; justify-content: center; gap: 10px; padding: 12px 22px; border-radius: 999px; color: var(--site-on-deep); background: var(--site-deep); font-size: .78rem; font-weight: 800; white-space: normal; text-align: center; }
  .gs-nav__cta { min-height: 42px; padding: 10px 18px; }
  .gs-nav__menu { display: none; flex: 0 0 auto; min-width: 0; }
  .gs-nav__menu > summary { display: flex; min-height: 44px; flex-shrink: 0; align-items: center; justify-content: center; gap: 9px; padding: 10px 15px; border: 1px solid rgba(20,35,46,.2); border-radius: 999px; cursor: pointer; font-size: .76rem; font-weight: 800; white-space: nowrap; list-style: none; }
  .gs-nav__menu > summary::-webkit-details-marker { display: none; }
  .gs-nav__menu-panel { position: absolute; top: calc(100% + 1px); right: 0; display: grid; width: min(320px, 100%); max-height: calc(100vh - 92px); gap: 10px; overflow-y: auto; padding: 18px; border: 1px solid rgba(20,35,46,.14); border-radius: 18px; color: var(--site-ink); background: var(--site-white); box-shadow: 0 18px 44px rgba(8,24,39,.18); }
  .gs-nav__mobile-links { display: grid; }
  .gs-nav__mobile-links a { display: flex; min-height: 44px; align-items: center; padding: 10px 8px; border-bottom: 1px solid rgba(20,35,46,.1); font-size: .84rem; font-weight: 700; }
  .gs-nav__menu-cta { width: 100%; margin-top: 4px; }
  .gs-hero { position: relative; overflow: hidden; padding: clamp(58px, 8vw, 108px) 0 clamp(64px, 8vw, 110px); background: linear-gradient(135deg, var(--site-paper) 48%, var(--site-soft) 100%); }
  .gs-hero::after { content: ''; position: absolute; top: -180px; right: -120px; width: 440px; height: 440px; border: 1px solid color-mix(in srgb, var(--site-accent) 22%, transparent); border-radius: 50%; pointer-events: none; }
  .gs-hero__grid { position: relative; z-index: 1; display: grid; grid-template-columns: 1.04fr .96fr; align-items: center; gap: clamp(40px, 7vw, 92px); }
  .gs-hero__copy { min-width: 0; }
  .gs-hero__copy > * { min-width: 0; overflow-wrap: anywhere; animation: gs-rise 700ms both; }
  .gs-hero__copy > :nth-child(2) { animation-delay: 70ms; }
  .gs-hero__copy > :nth-child(3) { animation-delay: 140ms; }
  .gs-hero__copy > :nth-child(4) { animation-delay: 210ms; }
  .gs-hero__visual { animation: gs-rise 900ms 120ms both; }
  @keyframes gs-rise { from { opacity: .25; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  .gs-kicker { display: inline-flex; max-width: 100%; flex-wrap: wrap; align-items: center; gap: 9px; margin-bottom: 22px; color: var(--site-deep); font-size: .65rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
  .gs-kicker::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--site-accent); }
  .gs-hero h1 { max-width: 760px; margin-bottom: 24px; font-family: Georgia, 'Times New Roman', serif; font-size: clamp(3.2rem, 6.2vw, 6.2rem); font-weight: 400; line-height: .98; letter-spacing: -.045em; }
  .gs-hero__description { max-width: 590px; margin-bottom: 32px; color: var(--site-muted); font-size: 1.02rem; }
  .gs-hero__actions { display: flex; min-width: 0; flex-wrap: wrap; align-items: center; gap: 14px; }
  .gs-button--ghost { color: var(--site-deep); background: transparent; border: 1px solid rgba(20,35,46,.2); }
  .gs-hero__note { display: flex; align-items: center; gap: 10px; margin-top: 30px; color: var(--site-muted); font-size: .72rem; }
  .gs-hero__note::before { content: ''; width: 26px; height: 1px; background: var(--site-accent); }
  .gs-hero__visual { position: relative; }
  .gs-hero__photo-wrap { position: relative; overflow: hidden; min-height: 510px; border-radius: 220px 220px 28px 28px; background: var(--site-soft); box-shadow: 0 30px 70px rgba(20,35,46,.12); }
  .gs-hero__photo { width: 100%; height: 100%; min-height: 510px; object-fit: cover; object-position: center 28%; }
  .gs-hero__badge { position: absolute; right: 18px; bottom: 18px; left: 18px; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 18px 20px; border: 1px solid rgba(255,255,255,.35); border-radius: 16px; color: #fff; background: rgba(8,24,39,.82); backdrop-filter: blur(12px); }
  .gs-hero__badge small { display: block; margin-bottom: 4px; color: rgba(255,255,255,.66); font-size: .56rem; letter-spacing: .13em; text-transform: uppercase; }
  .gs-hero__badge strong { font-family: Georgia, serif; font-size: 1.2rem; font-weight: 400; }
  .gs-hero__badge span { font-size: 1.5rem; }
  .gs-strip { border-block: 1px solid rgba(20,35,46,.12); background: var(--site-white); }
  .gs-strip__inner { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); }
  .gs-strip__item { display: grid; align-content: center; gap: 5px; min-height: 108px; padding: 22px 24px; color: var(--site-deep); text-align: center; }
  .gs-strip__item strong { font-size: .66rem; letter-spacing: .06em; text-transform: uppercase; }
  .gs-strip__item small { color: var(--site-muted); font-size: .68rem; line-height: 1.45; }
  .gs-strip__item + .gs-strip__item { border-left: 1px solid rgba(20,35,46,.12); }
  .gs-section { padding: clamp(72px, 9vw, 120px) 0; scroll-margin-top: 82px; }
  .gs-section--soft { background: var(--site-soft); }
  .gs-section__heading { max-width: 760px; margin-bottom: 44px; }
  .gs-section__heading h2 { margin-bottom: 16px; font-family: Georgia, serif; font-size: clamp(2.6rem, 5vw, 4.8rem); font-weight: 400; line-height: 1.02; letter-spacing: -.035em; }
  .gs-section__heading p { max-width: 620px; margin-bottom: 0; color: var(--site-muted); }
  .gs-services { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
  .gs-service { min-width: 0; min-height: 230px; padding: 30px; border: 1px solid rgba(20,35,46,.12); border-radius: 22px; background: var(--site-white); overflow-wrap: anywhere; }
  .gs-service__number { display: grid; width: 42px; height: 42px; place-items: center; margin-bottom: 32px; border-radius: 50%; color: var(--site-deep); background: var(--site-soft); font-family: Georgia, serif; }
  .gs-service h3 { margin-bottom: 12px; font-size: 1rem; }
  .gs-service p { margin-bottom: 0; color: var(--site-muted); font-size: .86rem; }
  .gs-about__grid { display: grid; grid-template-columns: .9fr 1.1fr; align-items: center; gap: clamp(40px, 7vw, 90px); }
  .gs-about__photo { width: 100%; height: 540px; object-fit: cover; object-position: center; border-radius: 26px; }
  .gs-about h2 { margin-bottom: 24px; font-family: Georgia, serif; font-size: clamp(2.6rem, 5vw, 4.8rem); font-weight: 400; line-height: 1.02; letter-spacing: -.035em; }
  .gs-about p { color: var(--site-muted); }
  .gs-signature { display: flex; align-items: center; gap: 14px; margin-top: 30px; }
  .gs-signature__mark { display: grid; width: 46px; height: 46px; place-items: center; border-radius: 50%; color: var(--site-on-deep); background: var(--site-deep); font-family: Georgia, serif; }
  .gs-signature strong, .gs-signature small { display: block; }
  .gs-signature small { color: var(--site-muted); }
  .gs-faq { display: grid; grid-template-columns: .8fr 1.2fr; gap: clamp(40px, 7vw, 90px); }
  .gs-faq h2 { margin-bottom: 0; font-family: Georgia, serif; font-size: clamp(2.6rem, 5vw, 4.6rem); font-weight: 400; line-height: 1.02; letter-spacing: -.035em; }
  .gs-faq__item { border-bottom: 1px solid rgba(20,35,46,.16); }
  .gs-faq__item summary { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 24px 0; cursor: pointer; font-weight: 800; list-style: none; }
  .gs-faq__item summary::-webkit-details-marker { display: none; }
  .gs-faq__item summary::after { content: '+'; color: var(--site-deep); font-size: 1.5rem; font-weight: 400; }
  .gs-faq__item[open] summary::after { content: '−'; }
  .gs-faq__item p { margin-bottom: 24px; color: var(--site-muted); }
  .gs-contact { padding: clamp(64px, 8vw, 100px) 0; color: var(--site-on-deep); background: var(--site-deep); }
  .gs-contact__grid { display: grid; grid-template-columns: 1.05fr .95fr; align-items: center; gap: clamp(40px, 7vw, 90px); }
  .gs-contact h2 { margin-bottom: 20px; font-family: Georgia, serif; font-size: clamp(3rem, 5.8vw, 5.6rem); font-weight: 400; line-height: 1; letter-spacing: -.04em; }
  .gs-contact p { color: var(--site-on-deep); }
  .gs-contact .gs-button { color: var(--site-on-deep); background: var(--site-white); }
  .gs-contact__card { display: grid; gap: 18px; padding: 32px; border: 1px solid color-mix(in srgb, var(--site-on-deep) 22%, transparent); border-radius: 24px; background: color-mix(in srgb, var(--site-on-deep) 6%, transparent); }
  .gs-contact__row { display: grid; gap: 3px; }
  .gs-contact__row small { color: var(--site-on-deep); font-size: .58rem; letter-spacing: .12em; text-transform: uppercase; }
  .gs-contact__row a, .gs-contact__row strong { font-size: .94rem; overflow-wrap: anywhere; }
  .gs-footer { padding: 34px 0; color: var(--site-muted); background: var(--site-white); font-size: .7rem; }
  .gs-footer__inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
  .gs-floating-contact { position: fixed; right: max(22px, env(safe-area-inset-right)); bottom: max(22px, env(safe-area-inset-bottom)); z-index: 12; display: inline-flex; min-height: 50px; align-items: center; gap: 9px; padding: 12px 18px; border: 1px solid rgba(255,255,255,.3); border-radius: 999px; color: #fff; background: #1f8f5f; box-shadow: 0 14px 34px rgba(8,24,39,.2); font-size: .74rem; font-weight: 800; transition: transform 180ms ease, box-shadow 180ms ease; }
  .gs-floating-contact--instagram { background: #493660; }
  .gs-floating-contact--phone { background: #294b63; }
  .gs-floating-contact:hover { transform: translateY(-2px); box-shadow: 0 18px 40px rgba(8,24,39,.26); }
  .generated-site--clinical .gs-hero { background: var(--site-white); }
  .generated-site--clinical .gs-hero__photo-wrap { min-height: 460px; border-radius: 26px; }
  .generated-site--clinical .gs-hero__photo { min-height: 460px; }
  .generated-site--clinical .gs-hero h1 { font-family: Arial, Helvetica, sans-serif; font-size: clamp(3rem, 5.4vw, 5.4rem); font-weight: 800; line-height: 1.02; letter-spacing: -.055em; }
  .generated-site--clinical .gs-service { border-radius: 16px; }
  .generated-site--impact { color: var(--site-white); background: #081827; }
  .generated-site--impact .gs-nav { color: var(--site-white); background: #081827; border-color: rgba(255,255,255,.14); }
  .generated-site--impact .gs-brand small { color: rgba(255,255,255,.58); }
  .generated-site--impact .gs-brand__mark { color: var(--site-on-accent); background: var(--site-accent); }
  .generated-site--impact .gs-nav__cta, .generated-site--impact .gs-button { color: var(--site-on-accent); background: var(--site-accent); }
  .generated-site--impact .gs-nav__menu > summary { border-color: rgba(255,255,255,.3); }
  .generated-site--impact .gs-hero { color: var(--site-white); background: #081827; }
  .generated-site--impact .gs-kicker { color: var(--site-accent); }
  .generated-site--impact .gs-hero__description, .generated-site--impact .gs-hero__note { color: rgba(255,255,255,.68); }
  .generated-site--impact .gs-button--ghost { color: var(--site-white); border-color: rgba(255,255,255,.25); }
  .generated-site--impact .gs-hero__photo-wrap { border-radius: 26px; box-shadow: none; }
  .generated-site--impact .gs-strip { color: #081827; background: var(--site-accent); border: 0; }
  .generated-site--impact .gs-strip__item { color: var(--site-on-accent); }
  .generated-site--impact .gs-strip__item small { color: color-mix(in srgb, var(--site-on-accent) 76%, transparent); }
  .generated-site--impact .gs-strip__item + .gs-strip__item { border-color: rgba(8,24,39,.2); }
  .generated-site--impact .gs-section { color: var(--site-white); background: #081827; }
  .generated-site--impact .gs-section--soft { color: var(--site-ink); background: var(--site-soft); }
  .generated-site--impact .gs-section__heading p, .generated-site--impact .gs-about p { color: rgba(255,255,255,.66); }
  .generated-site--impact .gs-section--soft .gs-section__heading p, .generated-site--impact .gs-section--soft .gs-about p { color: var(--site-muted); }
  .generated-site--impact .gs-service { color: var(--site-ink); }
  .generated-site--impact .gs-signature small { color: rgba(255,255,255,.6); }
  .generated-site--impact .gs-faq__item { border-color: rgba(255,255,255,.16); }
  .generated-site--impact .gs-faq__item summary::after { color: var(--site-accent); }
  .generated-site--impact .gs-faq__item p { color: rgba(255,255,255,.66); }
  .generated-site--impact .gs-contact { color: var(--site-on-accent); background: var(--site-accent); }
  .generated-site--impact .gs-contact p, .generated-site--impact .gs-contact__card { color: var(--site-on-accent); }
  .generated-site--impact .gs-contact p { color: var(--site-on-accent); }
  .generated-site--impact .gs-contact__card { border-color: color-mix(in srgb, var(--site-on-accent) 22%, transparent); background: color-mix(in srgb, var(--site-on-accent) 6%, transparent); }
  .generated-site--impact .gs-contact__row small { color: var(--site-on-accent); }
  .generated-site--impact .gs-contact .gs-button { color: var(--site-on-accent); background: #fff; }
  .generated-site--minimal .gs-hero { padding-block: 64px 84px; background: var(--site-white); }
  .generated-site--minimal .gs-hero__grid { grid-template-columns: 1.1fr .9fr; gap: 54px; }
  .generated-site--minimal .gs-hero h1 { font-size: clamp(3rem, 5.3vw, 5.3rem); }
  .generated-site--minimal .gs-hero__photo-wrap { min-height: 430px; border-radius: 18px; box-shadow: none; }
  .generated-site--minimal .gs-hero__photo { min-height: 430px; }
  .generated-site--minimal .gs-strip__item { min-height: 92px; }
  .generated-site--minimal .gs-service { min-height: 0; border: 0; border-top: 1px solid rgba(20,35,46,.16); border-radius: 0; background: transparent; }
  .gs-hero--center .gs-hero__grid { grid-template-columns: 1fr; max-width: 980px; text-align: center; }
  .gs-hero--center .gs-hero__copy { display: grid; justify-items: center; }
  .gs-hero--center .gs-hero h1 { max-width: 900px; }
  .gs-hero--center .gs-hero__description { max-width: 680px; }
  .gs-hero--center .gs-hero__actions { justify-content: center; }
  .gs-hero--center .gs-hero__note { justify-content: center; }
  .gs-hero--center .gs-hero__visual { width: min(100%, 520px); margin-inline: auto; }
  .gs-hero--center .gs-hero__photo-wrap, .gs-hero--center .gs-hero__photo { min-height: 440px; }
  .gs-hero--compact .gs-hero { padding-block: 52px 68px; }
  .gs-hero--compact .gs-hero__grid { grid-template-columns: 1.2fr .8fr; gap: clamp(32px, 5vw, 64px); }
  .gs-hero--compact .gs-hero h1 { font-size: clamp(3rem, 5.2vw, 5.2rem); }
  .gs-hero--compact .gs-hero__photo-wrap, .gs-hero--compact .gs-hero__photo { min-height: 390px; }
  .gs-photo--arch .gs-hero__photo-wrap { border-radius: 220px 220px 28px 28px; }
  .gs-photo--rounded .gs-hero__photo-wrap { border-radius: 28px; }
  .gs-photo--square .gs-hero__photo-wrap { border-radius: 8px; }
  .gs-services--list .gs-services { grid-template-columns: 1fr; gap: 0; }
  .gs-services--list .gs-service { display: grid; grid-template-columns: 48px minmax(150px, .55fr) 1fr; align-items: start; gap: 22px; min-height: 0; padding: 26px 0; border: 0; border-top: 1px solid rgba(20,35,46,.16); border-radius: 0; background: transparent; box-shadow: none; }
  .gs-services--list .gs-service__number { margin-bottom: 0; }
  .gs-services--list .gs-service h3 { margin-bottom: 0; }
  @media (max-width: 900px) {
    .gs-nav__inner { gap: 16px; }
    .gs-nav__links, .gs-nav__inner > .gs-nav__cta { display: none; }
    .gs-nav__menu { display: block; }
    .gs-hero__grid, .gs-about__grid, .gs-faq, .gs-contact__grid, .gs-hero--compact .gs-hero__grid { grid-template-columns: 1fr; }
    .gs-hero__visual, .gs-hero--center .gs-hero__visual { max-width: 620px; }
    .gs-services { grid-template-columns: 1fr; }
    .gs-services--list .gs-service { grid-template-columns: 42px 1fr; gap: 16px; }
    .gs-services--list .gs-service p { grid-column: 2; }
    .gs-strip__inner { grid-template-columns: repeat(2, 1fr); }
    .gs-strip__item:nth-child(3) { border-left: 0; border-top: 1px solid rgba(20,35,46,.12); }
    .gs-strip__item:nth-child(4) { border-top: 1px solid rgba(20,35,46,.12); }
    .gs-about__photo { height: 420px; }
  }
  @media (max-width: 600px) {
    .gs-shell { width: min(100% - 36px, 1180px); }
    .gs-nav__inner { min-height: 72px; gap: 12px; }
    .gs-brand { gap: 9px; }
    .gs-brand__mark { width: 38px; height: 38px; flex-basis: 38px; }
    .gs-nav__menu-panel { max-height: calc(100vh - 82px); }
    .gs-hero { padding-block: 46px 56px; }
    .gs-hero h1 { font-size: clamp(2.9rem, 15vw, 4.5rem); }
    .gs-hero__description { font-size: .94rem; }
    .gs-hero__photo-wrap, .gs-hero__photo { min-height: 390px; }
    .gs-hero__photo-wrap, .gs-photo--arch .gs-hero__photo-wrap { border-radius: 160px 160px 22px 22px; }
    .gs-hero--center .gs-hero__photo-wrap, .gs-hero--center .gs-hero__photo { min-height: 400px; }
    .gs-hero__badge { padding: 14px; }
    .gs-hero__badge strong { font-size: 1rem; }
    .gs-strip__item { padding: 16px 8px; font-size: .54rem; }
    .gs-section { padding-block: 62px; }
    .gs-section__heading h2, .gs-about h2, .gs-faq h2, .gs-contact h2 { font-size: clamp(2.5rem, 13vw, 3.7rem); }
    .gs-service { min-height: 0; padding: 24px; }
    .gs-about__photo { height: 340px; }
    .gs-contact__card { padding: 24px; }
    .gs-footer__inner { align-items: flex-start; flex-direction: column; }
    .generated-site--minimal .gs-hero__grid { gap: 34px; }
  }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .gs-hero__copy > *, .gs-hero__visual { animation: none; }
    .gs-floating-contact { transition: none; }
  }
`;
