import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceDir = '/tmp/theernie-pages-html';
const imageDir = path.join(root, 'lab', 'assets', 'images');

const entries = [
  { id: 552, title: 'Angry Bear', slug: 'angry-bear', category: 'pedals', label: 'Pedal Builds', summary: 'A modified Big Muff and Pharaoh-style fuzz with a boost and multiple clipping options.' },
  { id: 97, title: 'Tod', slug: 'tod', category: 'pedals', label: 'Pedal Builds', summary: 'A focused transparent overdrive based on the Timmy and later merged into the Little Green Man.' },
  { id: 127, title: 'Bumble Bee', slug: 'bumble-bee', category: 'pedals', label: 'Pedal Builds', summary: 'A digitally controlled, all-analog tremolo prototype with several sweep shapes.' },
  { id: 576, title: 'JCA 2112 Mods', slug: 'jca-2112-mods', category: 'amps', label: 'Amplifiers', summary: 'Preamp, tone-stack, and power-section modifications for the Jet City JCA2112.' },
  { id: 669, title: 'Sadowsky Clone', slug: 'sadowsky-clone', category: 'circuits', label: 'Circuits & Studies', summary: 'A Sadowsky-style onboard preamp study with practical filtering and installation notes.' },
  { id: 681, title: 'Crackle Not Okay', slug: 'crackle-not-okay', category: 'circuits', label: 'Circuits & Studies', summary: 'A modification for reducing noisy boost and gain controls in a ZVEX Box of Rock.' },
  { id: 31, title: 'Overdrive Genealogy', slug: 'overdrive-genealogy', category: 'circuits', label: 'Circuits & Studies', summary: 'A compact guide to soft clipping, hard clipping, hybrid, FET, and amplifier-simulator circuits.' },
  { id: 270, title: 'Tube Screamer Study', slug: 'tube-screamer-study', category: 'circuits', label: 'Circuits & Studies', summary: 'A detailed TS9 study covering 808, gain, buffer, clipping, component, and LED modifications.' },
  { id: 37, title: 'Cable Capacitance', slug: 'cable-capacitance', category: 'guides', label: 'Guides & Tools', summary: 'How cable length, pickup impedance, and buffering affect high-frequency response.' },
  { id: 595, title: 'Corner Frequency Calculator', slug: 'corner-frequency-calculator', category: 'guides', label: 'Guides & Tools', summary: 'An interactive calculator for finding an RC filter corner frequency.' },
  { id: 5, title: 'Solo Master', slug: 'solo-master', category: 'archive', label: 'Archive', summary: 'Archived notes for an early iPhone app that mapped available notes from a song’s chords.' },
];

const idRoutes = new Map(entries.map((entry) => [String(entry.id), `/lab/${entry.category}/${entry.slug}/`]));
const downloads = new Map();
const firstImages = new Map();

const decodeEntities = (value) => value
  .replaceAll('&nbsp;', ' ')
  .replaceAll('&#8211;', '–')
  .replaceAll('&#8217;', '’')
  .replaceAll('&#8220;', '“')
  .replaceAll('&#8221;', '”')
  .replaceAll('&#8230;', '…')
  .replaceAll('&amp;', '&');

function extractContent(id) {
  const html = fs.readFileSync(path.join(sourceDir, `${id}.html`), 'utf8');
  const marker = '<div class="post-entry">';
  const start = html.indexOf(marker);
  const end = html.indexOf('<!-- end of .post-entry', start);
  if (start < 0 || end < 0) throw new Error(`Could not extract page ${id}`);
  return html.slice(start + marker.length, end).replace(/\s*<\/div>\s*$/, '').trim();
}

function attr(tag, name) {
  return tag.match(new RegExp(`${name}=["']([^"']*)["']`, 'i'))?.[1] || '';
}

function chooseImage(tag) {
  const candidates = attr(tag, 'srcset').split(',').map((item) => {
    const match = item.trim().match(/^(\S+)\s+(\d+)w$/);
    return match ? { url: match[1], width: Number(match[2]) } : null;
  }).filter(Boolean).sort((a, b) => b.width - a.width);
  return candidates[0]?.url || attr(tag, 'src');
}

function localizeImages(content, entry) {
  content = content.replace(/<a\b[^>]*href=["'][^"']+\.(?:jpe?g|png|gif)(?:\?[^"']*)?["'][^>]*>([\s\S]*?)<\/a>/gi, '$1');
  let count = 0;
  return content.replace(/<img\b[^>]*>/gi, (tag) => {
    const remote = chooseImage(tag).replace(/^http:\/\//i, 'https://');
    if (!remote.includes('theernie.com/wp-content/uploads/')) return '';
    count += 1;
    const parsed = new URL(remote);
    const extension = path.extname(parsed.pathname).toLowerCase() || '.jpg';
    const base = path.basename(parsed.pathname, extension).replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
    const filename = `${entry.slug}-${count}-${base}${extension}`;
    const output = path.join(imageDir, filename);
    downloads.set(output, remote);
    if (!firstImages.has(entry.id)) firstImages.set(entry.id, `assets/images/${filename}`);
    const alt = decodeEntities(attr(tag, 'alt') || entry.title).replaceAll('"', '&quot;');
    return `<img src="../../assets/images/${filename}" alt="${alt}" loading="lazy">`;
  });
}

function calculatorMarkup() {
  const resistors = [['100','100 Ω'],['150','150 Ω'],['220','220 Ω'],['470','470 Ω'],['1000','1 kΩ'],['3300','3.3 kΩ'],['5000','5 kΩ'],['10000','10 kΩ'],['20000','20 kΩ'],['50000','50 kΩ'],['100000','100 kΩ'],['330000','330 kΩ'],['470000','470 kΩ'],['750000','750 kΩ'],['1000000','1 MΩ'],['1500000','1.5 MΩ'],['2200000','2.2 MΩ']];
  const caps = [['1','1 µF'],['.470000','470 nF'],['.220000','220 nF'],['.100000','100 nF'],['.047000','47 nF'],['.022000','22 nF'],['.010000','10 nF'],['.004700','4.7 nF'],['.002200','2.2 nF'],['.001000','1 nF'],['.000820','820 pF'],['.000680','680 pF'],['.000470','470 pF'],['.000250','250 pF'],['.000100','100 pF'],['.000047','47 pF']];
  const options = (values) => values.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
  return `<div class="lab-tool">
    <div class="lab-tool-field"><label for="resistance">Resistance</label><select id="resistance">${options(resistors)}</select></div>
    <div class="lab-tool-field"><label for="capacitance">Capacitance</label><select id="capacitance">${options(caps)}</select></div>
    <div class="lab-tool-result"><span>Corner frequency</span><output id="corner-answer">1,591.55 Hz</output></div>
  </div>
  <p>The calculator uses <strong>f = 1 / (2πRC)</strong>. Resistance is entered in ohms and capacitance in microfarads.</p>
  <script>
    (() => {
      const resistance = document.querySelector('#resistance');
      const capacitance = document.querySelector('#capacitance');
      const answer = document.querySelector('#corner-answer');
      const update = () => {
        const frequency = 1000000 / (2 * Math.PI * Number(resistance.value) * Number(capacitance.value));
        answer.textContent = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(frequency) + ' Hz';
      };
      resistance.addEventListener('change', update);
      capacitance.addEventListener('change', update);
      update();
    })();
  </script>`;
}

function sanitize(content, entry) {
  if (entry.id === 595) return calculatorMarkup();
  content = content.replace(/<object[\s\S]*?<\/object>/gi, (object) => {
    const id = object.match(/youtube\.com\/v\/([^?&"'<]+)/i)?.[1];
    return id ? `<div class="video-frame lab-video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${entry.title} video" loading="lazy" allowfullscreen></iframe></div>` : '';
  });
  content = content.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  content = localizeImages(content, entry);
  content = content.replace(/\s(?:class|id|style|width|height|title|srcset|sizes|decoding|fetchpriority|aria-describedby)=["'][^"']*["']/gi, '');
  content = content.replace(/<p>\s*(?:&nbsp;|\s)*<\/p>/gi, '');
  content = content.replace(/<p>\s*<strong>([^<]+)<\/strong>\s*<\/p>/gi, '<h2>$1</h2>');
  content = content.replace(/href=["']https?:\/\/(?:www\.)?theernie\.com\/\?page_id=(\d+)["']/gi, (_, id) => `href="${idRoutes.get(id) || '/lab/'}"`);
  content = content.replace(/href=["']\/?\?page_id=(\d+)["']/gi, (_, id) => `href="${idRoutes.get(id) || '/lab/'}"`);
  content = content.replace(/href=["']http:\/\/sospedals\.com\/pedals-2\/little-green-man\/?["']/gi, 'href="/pedals-2/little-green-man/"');
  return decodeEntities(content);
}

function header(relativeRoot, labHref) {
  return `<header class="site-header"><div class="shell header-inner"><a class="brand brand-lockup" href="${relativeRoot}index.html" aria-label="SOS Pedals home"><span class="brand-symbol"><img src="${relativeRoot}assets/images/brand/sos-full-mark.png" alt=""></span><span class="brand-word"><strong>SOS PEDALS</strong><small>Handmade analog effects</small></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button><nav id="site-nav" class="site-nav" aria-label="Primary navigation"><a href="${relativeRoot}index.html">Home</a><a href="${relativeRoot}pedals-2/index.html">Pedals</a><a class="active" href="${labHref}">Lab</a><a href="${relativeRoot}about/index.html">About</a></nav></div></header>`;
}

function footer(relativeRoot) {
  return `<footer class="site-footer"><div class="shell footer-inner"><div><a class="footer-brand" href="${relativeRoot}index.html" aria-label="SOS Pedals home"><img src="${relativeRoot}assets/images/brand/sos-full-mark.png" alt=""><span><strong>SOS PEDALS</strong><small>Handmade in Texas</small></span></a><p>Handmade effects from Stephenville, Texas.</p></div><div class="footer-links"><a href="mailto:ernie@sospedals.com">ernie@sospedals.com</a><a href="https://www.facebook.com/sospedalelectronics">Facebook</a><a href="https://www.youtube.com/user/stonescorpion5">YouTube</a></div><p class="copyright">© <span data-year>2026</span> SOS Pedals</p></div></footer>`;
}

function articlePage(entry, body) {
  const sourceUrl = `https://theernie.com/?page_id=${entry.id}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${entry.summary}"><title>${entry.title} | SOS Pedals Lab</title><link rel="icon" href="../../../assets/images/favicon.png"><link rel="stylesheet" href="../../../assets/css/styles.css"><script src="../../../assets/js/site.js" defer></script></head><body>${header('../../../', '../../index.html')}<main><section class="lab-article-hero"><div class="shell"><a class="back-link" href="../../index.html">Lab index</a><p class="eyebrow">${entry.label}</p><h1>${entry.title}</h1><p>${entry.summary}</p></div></section><article class="lab-article shell"><div class="lab-article-body">${body}</div><aside class="lab-source"><span>Originally published on The Ernie</span><a href="${sourceUrl}">View original source</a></aside></article></main>${footer('../../../')}</body></html>`;
}

fs.mkdirSync(imageDir, { recursive: true });

for (const entry of entries) {
  const content = sanitize(extractContent(entry.id), entry);
  const directory = path.join(root, 'lab', entry.category, entry.slug);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'index.html'), articlePage(entry, content));
}

const categoryOrder = ['pedals', 'amps', 'circuits', 'guides', 'archive'];
const categoryDescriptions = {
  pedals: ['Pedal Builds', 'Original builds and prototypes from the bench.'],
  amps: ['Amplifiers', 'Practical amplifier modification notes.'],
  circuits: ['Circuits & Studies', 'Deep dives into clipping, filtering, preamps, and familiar effects.'],
  guides: ['Guides & Tools', 'Useful references and interactive calculations.'],
  archive: ['Archive', 'Older projects preserved for reference.'],
};

const sections = categoryOrder.map((category) => {
  const [title, description] = categoryDescriptions[category];
  const cards = entries.filter((entry) => entry.category === category).map((entry) => {
    const image = firstImages.get(entry.id);
    return `<article class="lab-card">${image ? `<a class="lab-card-image" href="${entry.category}/${entry.slug}/"><img src="${image}" alt="${entry.title}" loading="lazy"></a>` : `<div class="lab-card-image lab-card-placeholder" aria-hidden="true"><span>SOS LAB</span></div>`}<div class="lab-card-body"><p class="status">${entry.label}</p><h3><a href="${entry.category}/${entry.slug}/">${entry.title}</a></h3><p>${entry.summary}</p><a class="text-link" href="${entry.category}/${entry.slug}/">Read article</a></div></article>`;
  }).join('');
  return `<section class="lab-category shell" id="${category}"><div class="lab-category-heading"><div><p class="eyebrow">${title}</p><h2>${title}</h2></div><p>${description}</p></div><div class="lab-grid">${cards}</div></section>`;
}).join('');

const labIndex = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Circuit studies, pedal builds, amplifier modifications, guides, and tools from the SOS Pedals bench."><title>The Lab | SOS Pedals</title><link rel="icon" href="../assets/images/favicon.png"><link rel="stylesheet" href="../assets/css/styles.css"><script src="../assets/js/site.js" defer></script></head><body>${header('../', 'index.html')}<main><section class="lab-hero"><div class="shell lab-hero-grid"><div><p class="eyebrow">Notes from the workbench</p><h1>The<br><em>Lab.</em></h1></div><div><p>Circuit studies, pedal builds, amplifier modifications, and practical tools collected from years at the bench.</p><nav class="lab-jump" aria-label="Lab categories">${categoryOrder.map((category) => `<a href="#${category}">${categoryDescriptions[category][0]}</a>`).join('')}</nav></div></div></section>${sections}</main>${footer('../')}</body></html>`;

fs.mkdirSync(path.join(root, 'lab'), { recursive: true });
fs.writeFileSync(path.join(root, 'lab', 'index.html'), labIndex);
fs.writeFileSync('/tmp/theernie-image-manifest.tsv', [...downloads.entries()].map(([output, url]) => `${url}\t${output}`).join('\n') + '\n');
console.log(`Generated ${entries.length} Lab entries and ${downloads.size} image downloads.`);
