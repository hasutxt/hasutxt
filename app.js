const $ = (selector) => document.querySelector(selector);
const list = $('#story-list');
const content = $('#story-content');

const sidebar = $('#sidebar');
let catalog = [];
let selected = null;
let readingMode = ['original', 'translation', 'parallel'].includes(localStorage.getItem('readingMode'))
  ? localStorage.getItem('readingMode') : 'parallel';

function showTitle(el, entry) {
  if (!entry.titleLines) { el.textContent = entry.title; return; }
  el.replaceChildren(...entry.titleLines.map((text,i) => {
    const line = document.createElement('span');
    line.style.display = 'block';
    line.lang = i ? 'ja' : 'ko';
    line.textContent = text;
    return line;
  }));
}
function setMode(mode) {
  readingMode = mode;
  localStorage.setItem('readingMode', mode);
  content.className = `story-content mode-${mode}`;
  document.querySelectorAll('[data-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });
}

function closeLibrary() {
  sidebar.classList.remove('open');
  $('#mobile-library').setAttribute('aria-expanded', 'false');
  $('#mobile-backdrop').hidden = true;
}

// A translation may combine several paragraphs. Match consecutive groups
// using relative length, dialogue boundaries, punctuation and scene changes.
function parallelGroups(ja, ko) {
  if (ja.length === ko.length) return ja.map((line,i) => [[line], [ko[i]]]);
  if (!ja.length || !ko.length) return [[ja, ko]];
  const terms = [/吟子|긴코/, /小鈴|코스즈/, /徒町|카치마치/, /姫芽|히메/, /泉|이즈미/,
    /セラス|세라스/, /さやか|사야카/, /綴理|츠즈리/, /花帆|카호/, /瑠璃乃|루리노/,
    /梢|코즈에/, /慈(?!愛|母)|메구미/,
    /写真|사진/, /部室|부실/, /練習|연습/, /衣装|의상/, /曲|곡/, /先輩|선배/,
    /ライブ|라이브/, /卒業|졸업/, /スクールアイドル|스쿨 아이돌/, /学校|학교/];
  function features(lines) {
    const sums = [Array(5 + terms.length).fill(0)];
    for (const line of lines) {
      const counts = [line.replace(/\s/g,'').length, +(line === '***'),
        (line.match(/[「“]/g)||[]).length, (line.match(/[？?]/g)||[]).length,
        (line.match(/[！!]/g)||[]).length, ...terms.map(term => +term.test(line))];
      sums.push(counts.map((n,k) => sums.at(-1)[k] + n));
    }
    return sums;
  }
  const a = features(ja), b = features(ko);
  const ratio = b.at(-1)[0] / (a.at(-1)[0] || 1);
  const width = b.length;
  const costs = new Float64Array(a.length * width).fill(Infinity);
  const prev = new Int32Array(costs.length);
  costs[0] = 0;
  const limit = Math.max(12, Math.ceil(Math.max(ratio, ja.length / ko.length, ko.length / ja.length)));
  for (let i=1; i<a.length; i++) {
    for (let j=1; j<b.length; j++) {
      const at = i*width+j;
      const mismatch = /^[「“]/.test(ja[i] || '') !== /^[「“]/.test(ko[j] || '');
      for (let x=i-1; x>=Math.max(0,i-limit); x--) {
        for (let y=j-1; y>=Math.max(0,j-(i-x===1 ? limit : 2)); y--) {
          const from = x*width+y;
          if (!Number.isFinite(costs[from])) continue;
          const left = (a[i][0]-a[x][0])*ratio, right = b[j][0]-b[y][0];
          let cost = costs[from] + (left-right)**2/(left+right+10)
            + (mismatch ? 4 : 0) + 2.5*(i-x+j-y-2);
          if (cost >= costs[at]) continue;
          for (let k=1; k<a[i].length && cost<costs[at]; k++) {
            if (k>=5) {
              if ((a[i][k]>a[x][k]) !== (b[j][k]>b[y][k])) cost += 4;
            } else cost += Math.abs(a[i][k]-a[x][k]-b[j][k]+b[y][k]) * (k===1 ? 100 : k===2 ? 7 : 2);
          }
          if (cost < costs[at]) { costs[at]=cost; prev[at]=from; }
        }
      }
    }
  }
  const rows = [];
  for (let end=costs.length-1; end; end=prev[end]) {
    const start = prev[end];
    rows.push([ja.slice(Math.floor(start/width),Math.floor(end/width)),ko.slice(start%width,end%width)]);
  }
  return rows.reverse();
}

function createPage(page) {
  const section = document.createElement('section');
  section.className = 'page-block';
  section.id = `page-${page.number}`;
  section.dataset.page = String(page.number);

  if (page.label) {
    const heading = document.createElement('h3');
    heading.className = 'page-heading';
    heading.textContent = page.label;
    section.append(heading);
  }

  const grid = document.createElement('div');
  grid.className = 'page-grid';
  function addColumn(isOriginal, blocks) {
    const column = document.createElement('div');
    column.className = isOriginal ? 'original-column' : 'translated-column';
    const body = document.createElement('div');
    if (!blocks) {
      body.className = 'column-caption';
      body.innerHTML = '<span class="dot"></span>' + (isOriginal ? ' JAPANESE · 원문' : ' KOREAN · 번역문');
    } else {
      body.className = isOriginal ? 'original-text' : 'translation-text';
      body.lang = isOriginal ? 'ja' : 'ko';
      for (const block of blocks) {
        const element = document.createElement(block === '***' ? 'hr' : 'p');
        if (block !== '***') element.textContent = block;
        body.append(element);
      }
    }
    column.append(body);
    grid.append(column);
  }
  addColumn(true);
  addColumn(false);
  for (const [original, translated] of parallelGroups(page.originalParagraphs, page.paragraphs)) {
    addColumn(true, original);
    addColumn(false, translated);
  }
  section.append(grid);
  return section;
}

function showBonusComics(entry, atEnd) {
  const pages = atEnd ? entry.bonusComics || [] : [];
  $('#bonus-comics').hidden = pages.length === 0;
  $('#bonus-pages').replaceChildren(...pages.map(({src, width, height}, i) => {
    const image = document.createElement('img');
    image.alt = entry.title + ' 오마케 만화' + (pages.length > 1 ? ' ' + (i + 1) : '');
    image.width = width;
    image.height = height;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = src;
    const link = document.createElement('a');
    link.href = src;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', image.alt + ' 원본 크기로 보기 (새 탭)');
    link.append(image);
    return link;
  }));
}

async function openStory(entry, scroll = true) {
  selected = entry.id;
  list.querySelectorAll('button').forEach(button => {
    const active = button.dataset.story === entry.id;
    button.classList.toggle('active', active);
    button.setAttribute('aria-current', active ? 'true' : 'false');
  });
  try {
    const response = await fetch(entry.data + '?v=continuous2', {cache: 'no-cache'});
    if (!response.ok) throw new Error('작품을 불러오지 못했습니다.');
    const story = await response.json();
    if (selected !== entry.id) return;
    const continuousPages = entry.id === 'album-tree';
    const sections = story.sections || (continuousPages
      ? story.pages.map(page => ({...page, label: page.number + '쪽'}))
      : [{number: 1, originalParagraphs: story.pages.flatMap(page => page.originalParagraphs), paragraphs: story.pages.flatMap(page => page.paragraphs)}]);
    if (story.pages && !continuousPages && new URLSearchParams(location.search).has('part')) {
      const url = new URL(location.href);
      url.searchParams.delete('part');
      history.replaceState(null, '', url);
    }
    const unit = continuousPages ? '쪽' : '장';
    $('#part-unit').textContent = continuousPages ? '쪽으로 이동' : unit + ' 선택';
    $('#previous-part').textContent = '← 이전 ' + unit;
    $('#next-part').textContent = '다음 ' + unit + ' →';
    $('#part-navigation').setAttribute('aria-label', unit + ' 이동');
    showTitle($('#intro-title'), entry);
    showTitle($('#story-title'), entry);
    $('#story-subtitle').hidden = true;
    $('#collection-number').textContent = String(catalog.indexOf(entry) + 1).padStart(2, '0');
    $('#story-counter').textContent = `${String(catalog.indexOf(entry) + 1).padStart(2, '0')} / ${String(catalog.length).padStart(2, '0')}`;
    const picker = $('#part-select');
    const multiple = sections.length > 1;
    $('#part-picker').hidden = !multiple;
    const requested = Number(new URLSearchParams(location.search).get(continuousPages ? 'page' : 'part'));
    let index = continuousPages ? Math.max(0, sections.findIndex(s => s.number === requested)) : multiple && Number.isInteger(requested) && requested >= 1 && requested <= sections.length ? requested - 1 : 0;
    picker.replaceChildren(...sections.map((s, i) => new Option(s.label || story.title, String(i))));
    const pageBlocks = continuousPages ? sections.map(createPage) : [];
    if (continuousPages) content.replaceChildren(...pageBlocks);
    function showPart(next, navigate = false) {
      index = next;
      picker.value = String(index);
      if (!continuousPages) content.replaceChildren(createPage(sections[index]));
      showBonusComics(entry, continuousPages || index === sections.length - 1);
      $('#part-navigation').hidden = continuousPages || !multiple;
      $('#previous-part').disabled = index === 0;
      $('#next-part').disabled = index === sections.length - 1;
      if (navigate) {
        const url = new URL(location.href);
        url.searchParams.set('story', entry.id);
        url.searchParams.set(continuousPages ? 'page' : 'part', String(continuousPages ? sections[index].number : index + 1));
        history.replaceState(null, '', url);
      }
      if (navigate || (continuousPages && sections[index].number === requested)) {
        const target = continuousPages ? pageBlocks[index] : content;
        const header = document.querySelector('.site-header');
        content.style.setProperty('--site-header-height', header.getBoundingClientRect().height + 'px');
        requestAnimationFrame(() => {
          if (continuousPages) target.tabIndex = -1;
          target.focus({preventScroll:true});
          target.scrollIntoView({block:'start', behavior:'instant'});
        });
      }
    }
    picker.onchange = () => showPart(Number(picker.value), true);
    $('#previous-part').onclick = () => showPart(index - 1, true);
    $('#next-part').onclick = () => showPart(index + 1, true);
    showPart(index);
    setMode(readingMode);
    if (scroll) {
      $('#reader-toolbar').scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error-card';
    message.textContent = `소설을 표시하지 못했습니다: ${error.message}`;
    content.replaceChildren(message);
  }
  closeLibrary();
}

function renderCatalog() {
  list.replaceChildren(...catalog.map((entry, index) => {
    const button = document.createElement('button');
    button.className = 'story-link';
    button.type = 'button';
    button.dataset.story = entry.id;
    const number = document.createElement('span');
    number.className = 'story-num';
    number.textContent = String(index + 1).padStart(2, '0');
    const info = document.createElement('span');
    const title = document.createElement('strong');
    showTitle(title, entry);
    info.append(title);
    button.append(number, info);
    button.addEventListener('click', () => { location.assign('?story=' + encodeURIComponent(entry.id)); });
    return button;
  }));
}

document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
$('#back-to-top').addEventListener('click', () => window.scrollTo({top: 0, behavior: 'smooth'}));
$('#mobile-library').addEventListener('click', () => {
  const open = sidebar.classList.toggle('open');
  $('#mobile-library').setAttribute('aria-expanded', String(open));
  $('#mobile-backdrop').hidden = !open;
});
$('#mobile-backdrop').addEventListener('click', closeLibrary);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeLibrary(); });

async function init() {
  try {
    const response = await fetch('data/library.json?v=continuous2', {cache: 'no-cache'});
    if (!response.ok) throw new Error('목록을 불러오지 못했습니다.');
    catalog = (await response.json()).stories;
    renderCatalog();
    const cards = catalog.map((entry,i) => {
      const link = document.createElement('a');
      link.href = '?story=' + encodeURIComponent(entry.id);
      const num = document.createElement('small');
      num.textContent = String(i+1).padStart(2,'0');
      const title = document.createElement('strong');
      showTitle(title, entry);
      link.append(num,title);
      return link;
    });
    $('#home-stories').replaceChildren(...cards);
    const entry = catalog.find(e => e.id === new URLSearchParams(location.search).get('story'));
    if (entry) {
      $('#shelf-home').hidden = true;
      $('#story-view').hidden = false;
      await openStory(entry, false);
    }
  } catch (error) {
    const message = document.createElement('p');
    message.className = 'error-card';
    message.textContent = `소설 목록을 표시하지 못했습니다: ${error.message}`;
    $('#home-stories').replaceChildren(message);
  }
}
init();
