const mapLink=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:'#'}catch{return '#'}};
import { setupMotion } from './assets/motion.js';
import { embedRsvp } from './assets/rsvp.js?v=2';
import { setupScratchReveal } from "./assets/scratch.js?v=5";
import { celebrate } from "./assets/celebrate.js?v=1";
const $=s=>document.querySelector(s);
let config,editCopy,countdownTimer,openingTimer;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ornament='<div class="ornament" aria-hidden="true">❀</div>';
const receptionCard=e=>`<figure class="reception-card"><img class="artwork ceremony-image" width="941" height="1672" decoding="async" src="${escape(e.image)}" alt="Ivory floral arch overlooking a misty lake" loading="lazy">
    <figcaption class="reception-copy">
      <h2>${escape(e.title)}</h2>
      ${eventDivider("date")}
      ${illustratedDate(e.date)}
      ${eventDivider("time")}
      <p class="illustrated-time">${escape(e.time)}</p>
      ${eventDivider("venue")}
      <p class="illustrated-venue-label">Venue</p>
      <p class="illustrated-venue">${escape(e.venue)}</p>
    </figcaption>
    <div class="reception-swing"><svg class="swing-ropes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12 6 L23 79 M88 6 L78 79" fill="none" stroke="#916b2f" stroke-width=".65"/><path d="M12 6 L23 79 M88 6 L78 79" fill="none" stroke="#e9ca78" stroke-width=".3" stroke-dasharray=".4 .25"/></svg><img class="swing-couple" src="./assets/reception-swing.webp" width="1024" height="1536" decoding="async" alt="Bride and groom on a swing moving gently front and back" loading="lazy"></div></figure>`;
const textCard=(title,copy,bg,kicker='')=>`<section class="text-card" ${bg?`style="background-image:url('${escape(bg)}')"`:''}><div class="text-card-content"><p class="kicker">${escape(kicker)}</p>${ornament}<h2>${escape(title)}</h2><p>${escape(copy)}</p>${ornament}</div></section>`;
const illustratedLayouts = new Set(['mehendi', 'haldi', 'sangeet', 'wedding']);
const artwork = (src, attributes = '') => `<img class="artwork" width="941" height="1672" decoding="async" src="${escape(src)}" alt="" ${attributes}>`;

// Verified glyph sequences for the card’s Devanagari text in Kruti Dev 501.
// Keep standard Devanagari as the editable and accessible source.
const krutiWords = new Map([
  ['॥', 'AA'], ['श्री', 'Jh'], ['गणेशाय', "x.ks'kk;"], ['नमः', 'ue%'],
  ['वक्रतुण्ड', 'oØrq.M'], ['महाकाय', 'egkdk;'], ['सूर्यकोटि', 'lw;ZdksfV'], ['समप्रभः', 'leçHk%'],
  ['निर्विघ्नं', 'fufoZ?ua'], ['कुरु', 'dq#'], ['मे', 'es'], ['देवः', 'nso%'],
  ['सर्वकार्येषु', 'loZdk;sZ"kq'], ['सर्वदा:', 'loZnk%'], ['सर्वदा', 'loZnk'], ['हल्दी', 'gYnh'],
  ['शुभ', "'kqHk"], ['विवाह', 'fookg'],
]);

function devanagari(text) {
  const parts = String(text ?? '').split(/(\s+)/);
  const glyphs = parts.map(part => /^\s*$/.test(part) ? part : krutiWords.get(part));
  if (glyphs.includes(undefined) || !text) return escape(text);
  return `<span class="devanagari-unicode">${escape(text)}</span><span class="devanagari-kruti" aria-hidden="true">${escape(glyphs.join(''))}</span>`;
}

function weddingTitle() {
  const [first, second] = config.titlePageNames ?? [];
  if (!first || !second) return "";
  const titleArt = new URL("./assets/wedding-title-garden.webp", import.meta.url).href;
  return `<section class="illustrated-card wedding-title-page">
    <img class="artwork" width="941" height="1672" decoding="async" src="${escape(titleArt)}" alt="" fetchpriority="high">
    <div class="wedding-title-copy">
      ${eventDivider("venue")}
      <h2><span data-name="${escape(first)}">${escape(first)}</span>
        <em>Weds</em>
        <span data-name="${escape(second)}">${escape(second)}</span></h2>
      ${eventDivider("venue")}
    </div>
    <button class="wedding-scroll-hint" type="button">Scroll to read <span aria-hidden="true">↓</span></button>
  </section>`;
}

function setupWeddingScrollHint(invitation) {
  const hint = invitation.querySelector(".wedding-scroll-hint");
  if (!hint) return;
  hint.onclick = () => {
    const details = hint.closest(".wedding-title-page").nextElementSibling;
    if (!details) return;
    hint.hidden = true;
    details.tabIndex = -1;
    details.focus({ preventScroll: true });
    details.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    });
  };
}

window.addEventListener("scroll", () => {
  const invitation = $("#invitation");
  if (invitation.hidden || window.scrollY <= 6) return;
  const hint = invitation.querySelector(".wedding-scroll-hint:not([hidden])");
  if (hint) hint.hidden = true;
}, { passive: true });

function illustratedHero() {
  const { invocation, verse, groomFamily, brideFamily } = config.heroTypography;
  const [, groom = config.names, bride] = config.names.match(/^(.+?)\s+&\s+(.+)$/) || [];
  return `<section class="illustrated-card illustrated-hero">
    ${artwork(config.hero)}
    <div class="hero-prayer" lang="sa">
      <p class="hero-invocation">${devanagari(invocation)}</p>
      <p class="hero-verse">${devanagari(verse)}</p>
    </div>
    <div class="hero-invitation">
      ${config.hosts ? `<p>${escape(config.hosts)}</p>` : ''}
      <p>${escape(config.invitation)}</p>
    </div>
    <h1 class="hero-groom" aria-label="${escape(config.names)} wedding invitation">${escape(groom)}</h1>
    <p class="hero-groom-family">${escape(groomFamily)}</p>
    ${bride ? `<p class="hero-with">with</p><p class="hero-bride">${escape(bride)}</p>
      <p class="hero-bride-family">${escape(brideFamily)}</p>` : ''}
  </section>`;
}

function eventDivider(section) {
  return `<span class="event-divider event-divider--${section}" aria-hidden="true">
    <span class="event-divider-flower"><span></span></span>
  </span>`;
}

function illustratedDate(date) {
  const parts = String(date ?? '').match(/^([^,]+),\s+(\d{1,2})(?:st|nd|rd|th)?\s+(\S+)\s+(\d{4})$/i);
  if (!parts) return `<p class="illustrated-date-row">${escape(date)}</p>`;
  const [, weekday, day, month, year] = parts.map(escape);
  return `<p class="card-visually-hidden">${escape(date)}</p>
    <p class="illustrated-weekday" aria-hidden="true">${weekday}</p>
    <p class="illustrated-date-row illustrated-date-row--split" aria-hidden="true">
      <span>${month}</span><strong>${day}</strong><span>${year}</span>
    </p>`;
}

function illustratedEvent(event) {
  const wedding = event.layout === 'wedding';
  const title = event.displayTitle || event.title;
  const hindiTitle = event.layout === 'haldi' && /\p{Script=Devanagari}/u.test(title);
  const hindiSubtitle = /\p{Script=Devanagari}/u.test(event.subtitle ?? '');
  return `<section class="illustrated-card illustrated-${event.layout}">
    ${artwork(event.image, 'loading="lazy"')}
    <h2 class="illustrated-title"${hindiTitle ? ' lang="hi"' : ''}>${hindiTitle ? devanagari(title) : escape(title)}</h2>
    ${event.subtitle ? `<p class="illustrated-subtitle"${hindiSubtitle ? ' lang="hi"' : ''}>${hindiSubtitle ? devanagari(event.subtitle) : escape(event.subtitle)}</p>` : ''}
    ${illustratedDate(event.date)}
    ${wedding ? eventDivider("date") + eventDivider("time") + eventDivider("venue") : ""}
    <p class="illustrated-time">${escape(event.time)}</p>
    <p class="illustrated-venue-label">Venue</p>
    <p class="illustrated-venue">${escape(event.venue)}</p>
  </section>`;
}

function renderHero() {
  if (!config.artworkMode) {
    return textCard(config.names, [config.hosts, config.invitation, config.dateLabel].filter(Boolean).join('\n\n'), config.heroBackground, 'THE WEDDING CELEBRATION');
  }
  if (config.heroTypography) return illustratedHero();
  return `<img class="artwork" width="941" height="1672" decoding="async" src="${escape(config.hero)}" alt="${escape(config.names)} wedding invitation">`;
}

function renderEvent(event) {
  if (event.layout === 'reception' || event.image === './assets/reception-background.webp') return receptionCard(event);
  if (!config.artworkMode) {
    return textCard([event.title, event.subtitle].filter(Boolean).join(' — '), [event.date, event.time, event.venue].filter(Boolean).join('\n'), event.background, 'JOIN US FOR');
  }
  if (illustratedLayouts.has(event.layout)) return illustratedEvent(event);
  return `<figure><img class="artwork ceremony-image" loading="lazy" src="${escape(event.image)}" alt="${escape(event.title)} invitation and event details"></figure>`;
}

function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),3500)}
function render(){
 document.documentElement.style.setProperty('--accent',config.accent);document.documentElement.style.setProperty('--paper',config.paper);document.body.style.setProperty('--accent',config.accent);document.body.style.setProperty('--paper',config.paper);
 document.title=config.names+' · Wedding invitation';
 $('#audio').src=config.music;if ($("#opening-video").getAttribute("src") !== config.opening) $('#opening-video').src=config.opening;
 $('#invitation').innerHTML=weddingTitle()+renderHero()+`<section class="section countdown-section">${ornament}<div class="countdown-wrap"><img src="./assets/countdown.webp" alt="Floral date frame" width="894" height="714" decoding="async"><div class="date-content"><p>${escape(config.dateLabel)}</p><div class="digits" id="countdown"></div><button class="scratch" id="scratch" aria-label="Scratch to reveal wedding date">✦ &nbsp; SCRATCH TO REVEAL &nbsp; ✦</button></div></div></section><div class="events">`+config.events.map(renderEvent).join('')+`</div>
 <section class="section venues"><h2 class="script">Where We Celebrate</h2>${ornament}${config.venues.map(v=>`<div class="venue-card"><span class="eyebrow">${escape(v.label)}</span><h3>${escape(v.name)}</h3>${v.address?`<p class="address">${escape(v.address)}</p>`:''}<a class="map-preview" href="${escape(mapLink(v.mapUrl))}" target="_blank" rel="noopener noreferrer" aria-label="Google Map location: ${escape(v.name)}"><iframe src="https://www.google.com/maps/embed?origin=mfe&amp;pb=!1m2!2m1!1s${encodeURIComponent(v.mapQuery||v.name+' '+v.address)}" title="Map of ${escape(v.name)}" loading="lazy" tabindex="-1" aria-hidden="true" referrerpolicy="no-referrer-when-downgrade"></iframe><span>Google Map location ↗</span></a></div>`).join('')}</section>
 <section class="section"><h2 class="script">${escape(config.rsvpTitle)}</h2>${ornament}<p>${escape(config.rsvpMessage)}</p><form id="rsvp-form" class="rsvp-form"><label for="guest-name">Your name *</label><input id="guest-name" name="name" required maxlength="120" autocomplete="name"><label for="guest-phone">Your number *</label><input id="guest-phone" name="phone" type="tel" required maxlength="24" autocomplete="tel" inputmode="tel"><label for="attendance">Will you attend? *</label><select name="attendance" id="attendance" required><option value="">Choose your response</option><option value="yes">Joyfully accept</option><option value="no">Regretfully decline</option></select><div id="guest-count-wrap"><label for="guests">Number of guests, including you *</label><input id="guests" name="guests" type="number" min="1" max="50" value="1" required></div><fieldset id="travel-options" class="travel-options" hidden disabled><legend>Which travel route would you prefer?</legend><label class="travel-choice"><input type="radio" name="travel_route" value="kolkata_train" required><span>Flight via Kolkata + train to Raiganj<br><small>Take Radhikapur Express</small></span></label><label class="travel-choice"><input type="radio" name="travel_route" value="bagdogra" required><span>Flight via Bagdogra (Siliguri)</span></label><label class="travel-choice"><input type="radio" name="travel_route" value="purnea" required><span>Flight via Purnea -> Cab to Raiganj</span></label></fieldset><button class="gold" type="submit">Send my response</button><p class="privacy">Draft preview: responses are saved only on this computer.</p><p class="rsvp-status" id="rsvp-status" role="status"></p></form></section>
 <section class="section signoff"><span class="eyebrow">WITH LOVE &amp; WARM REGARDS</span><h2 class="script">${escape(config.signoffNames||config.names)}</h2><p>${escape(config.dateLabel)}</p>${ornament}</section>`;
 setupMotion($('#invitation'),config);
  setupWeddingScrollHint($("#invitation"));
 const invitation = $('#invitation');
 if (invitation.querySelector('.devanagari-kruti') && document.fonts) {
   document.fonts.load('700 16px "Kruti Dev 501"').then(faces => {
     invitation.classList.toggle('kruti-ready', faces.length > 0);
   }).catch(() => {});
 }
 clearInterval(countdownTimer);countdownTimer=setInterval(updateCountdown,1000);updateCountdown();
  setupScratchReveal($("#scratch"));
  $("#scratch").addEventListener("scratch-reveal", (event) => celebrate(event.target.closest(".countdown-section"), event.target.getBoundingClientRect(), $(".date-content").getBoundingClientRect()));
 if (embedRsvp($('#rsvp-form'), config.rsvpWebAppUrl)) return;
 const note = document.createElement('p');
 note.textContent = 'RSVP will open soon. Please contact the hosts to respond.';
 $('#rsvp-form').replaceWith(note);
}
function updateCountdown(){const seconds=Math.max(0,Math.floor((new Date(config.date+'T00:00:00+05:30')-Date.now())/1000));const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];$('#countdown').innerHTML=values.map((v,i)=>`<div><b>${String(v).padStart(2,'0')}</b><small>${['Days','Hours','Minutes','Seconds'][i]}</small></div>`).join('')}
function updateMusic(){const playing=!$('#audio').paused;$('#music').textContent=playing?'♫':'♪';$('#music').setAttribute('aria-label',playing?'Pause background music':'Play background music')}
async function playMusic(){try{$('#audio').volume=.45;await $('#audio').play()}catch{}updateMusic()}
function finishOpening(){clearTimeout(openingTimer);$('#opening-video').pause();$('#opening').hidden=true;$('#invitation').hidden=false;$('#music').hidden=false;window.scrollTo({top:0,behavior:'instant'})}
$('#start').onclick=async()=>{if($('#start').disabled)return;$('#start').disabled=true;$('#start').hidden=true;playMusic();const v=$('#opening-video');if(v.error){finishOpening();return;}v.playbackRate=1.25;openingTimer=setTimeout(finishOpening,20000);try{await v.play()}catch{finishOpening()}};
$('#opening-video').onclick=()=>$('#start').click();$('#opening-video').onended=finishOpening;
$('#opening-video').onerror=()=>{if($('#start').hidden){finishOpening();return;}$('#start').textContent='Open invitation';};
$('#skip').onclick=()=>{playMusic();finishOpening()};
$('#music').onclick=()=>{$('#audio').paused?playMusic():$('#audio').pause();updateMusic()};$('#audio').onpause=updateMusic;$('#audio').onplay=updateMusic;
$('#replay').onclick=()=>{clearTimeout(openingTimer);$('#audio').pause();$('#opening-video').currentTime=0;$('#opening').hidden=false;$('#invitation').hidden=true;$('#music').hidden=true;$('#start').hidden=false;$('#start').disabled=false;window.scrollTo({top:0,behavior:'instant'})};
try{const response=await fetch('./config.json');if(!response.ok)throw Error();config=await response.json();render()}catch{$('#start').textContent='Please refresh the invitation';$('#start').disabled=true;toast('Unable to load the invitation configuration.')}

// After first paint, load the RSVP form, maps and remaining artwork in the background (while the
// opening plays) so everything is ready before guests scroll to it.
function warmArtwork() {
  const warm = () => document.querySelectorAll('#invitation iframe[loading="lazy"], #invitation img[loading="lazy"]').forEach(el => { el.loading = "eager"; });
  "requestIdleCallback" in window ? requestIdleCallback(warm, { timeout: 3000 }) : setTimeout(warm, 1500);
}
document.readyState === "complete" ? warmArtwork() : addEventListener("load", warmArtwork, { once: true });
