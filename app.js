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

// Paragraph starts [Japanese, Korean], indexed from zero within each section.
const readingPositions = {"album-tree":[[[0,0],[11,11],[13,12]],
"paired",
"paired",[[0,0],[2,1],[5,4],[8,7],[11,10],[13,12]],
"paired",[[0,0],[7,6],[8,7],[12,11]],[[0,0],[2,1],[5,4],[8,6],[12,10]],[[0,0],[14,14]],[[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[10,8],[11,9],[12,10],[13,11],[14,12],[15,13]],[[0,0],[5,4],[9,8],[12,11]],[[0,0],[4,4],[7,5],[11,9],[12,10],[14,12]],[[0,0],[13,13],[15,14]],
"paired",[[0,0],[5,5],[9,8],[13,12]],
"paired",[[0,0],[5,5],[7,6],[10,9]],[[0,0],[5,5],[7,6],[11,10],[12,11],[14,13]],[[0,0],[4,4],[6,5],[7,6],[10,8],[12,9],[14,10]],
"paired",[[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10],[12,11],[14,12],[15,13],[16,14],[17,15],[18,16],[19,17],[20,18]],
"paired",[[0,0],[2,1],[7,6],[10,9]],
"paired",[[0,0],[7,7],[9,8],[13,12]],[[0,0],[9,9],[11,10]],[[0,0],[8,8],[10,9]],[[0,0],[9,9],[12,13],[14,15]],[[0,0],[5,5],[6,7],[10,11]],
"paired",
"paired"],
"101-yume-zenpen-1":["paired",[[0,0],[6,6],[8,7],[13,11],[15,13],[16,14],[23,21],[28,26],[35,32],[36,33],[40,37],[43,39],[48,44],[54,49],[58,52],[62,56],[64,58],[65,59],[72,65],[78,71],[82,74],[88,80],[91,82],[95,85],[98,87],[101,88],[104,91],[108,94],[112,96],[116,100],[122,106],[124,107],[128,110],[132,114],[136,117],[140,120],[145,123],[150,127],[154,130],[158,134]],[[0,0],[5,3],[9,6],[14,10],[19,14],[24,16],[29,19],[33,21],[38,25],[43,29],[47,33],[52,38],[56,40],[61,44],[65,48],[70,51],[72,53],[73,54],[76,55],[82,59],[84,61],[90,65],[94,68],[97,71],[101,74],[105,77],[109,81],[111,82],[112,83],[116,86],[120,89],[124,91],[128,95],[129,96],[133,97],[139,99],[141,100],[142,101],[145,103],[147,105],[152,107],[155,110],[160,113],[165,118],[168,120],[172,124],[173,125],[176,127],[180,130],[185,135],[190,138],[193,141],[199,144],[203,147],[208,150],[213,153],[216,155],[220,159],[222,160],[227,164],[232,168],[236,171],[241,175],[248,180],[251,182],[257,185],[258,186],[259,187],[262,188],[267,192],[272,196],[275,198],[279,202],[284,204],[288,206],[292,210],[296,213],[300,215],[305,218],[308,220],[309,221],[315,223],[320,225],[324,226],[329,230],[332,231],[336,235],[340,238],[344,242],[349,246],[355,249],[356,250],[359,251],[362,253],[367,257],[374,260],[381,264],[386,267],[389,268],[395,271],[400,274],[405,278],[408,280],[411,282],[415,284],[422,288],[425,291],[429,292],[435,295],[439,297],[444,299],[448,301],[451,302],[456,304],[465,306],[472,309],[474,311],[476,312],[485,314],[488,315],[493,319],[501,321],[502,322],[505,324],[508,325],[512,327],[516,330],[522,335],[530,340],[535,343],[544,346],[551,350],[554,351],[557,353],[561,354],[566,356],[572,357],[577,361],[580,364],[590,368],[593,371],[596,372],[600,374],[604,377]],[[0,0],[4,3],[9,4],[13,8],[18,10],[22,11],[28,14],[32,15],[37,17],[41,19],[45,20],[50,25],[54,29],[57,31],[60,34],[61,35],[63,36],[67,37],[70,39],[75,43],[82,46],[87,51],[88,52],[91,53],[98,55],[104,56],[110,58],[115,61],[120,63],[126,65],[127,66],[131,67],[132,68],[137,69],[142,71],[147,73],[152,75],[154,76],[159,79],[163,82],[167,84],[173,88],[178,92],[182,95],[188,97],[192,99],[195,101],[196,102],[201,105],[210,107],[214,108],[218,109],[231,112],[236,114],[243,116],[246,118],[250,120],[255,123],[258,124],[263,128],[267,132],[271,133],[275,135],[282,137],[290,140],[296,142],[302,143],[307,147],[308,148],[311,149],[314,150],[319,154],[320,155],[327,158],[337,162],[340,163],[345,165],[352,167],[357,170],[361,172],[366,173],[370,175],[373,178],[377,179],[384,182],[390,187],[391,188],[394,190],[400,193],[403,196],[406,198],[411,200],[415,202],[418,204],[421,205],[427,208],[430,210],[434,213],[438,216],[443,219]],[[0,0],[3,2],[9,4],[12,7],[16,10],[20,13],[26,16],[31,21],[35,25],[39,27],[43,31],[50,33],[53,36],[55,37],[58,39]]],
"starsness":[[[0,0],[4,3],[10,7],[17,12],[24,16],[31,22],[38,28],[44,32],[50,36],[56,40],[60,42],[65,46],[70,50],[73,52],[78,56],[82,60],[85,61],[91,65],[96,68],[97,69],[99,70],[105,73],[110,75],[116,78],[123,81],[129,83],[134,85],[140,87],[144,88],[152,91],[158,93],[164,96],[170,98],[175,99],[180,102],[184,104],[186,106],[190,107],[194,108],[198,109],[203,113],[208,115],[211,116],[218,119],[222,120],[226,121],[227,122],[233,124],[236,125],[240,127],[244,129],[249,132],[255,134],[259,135],[262,136],[265,138],[268,139],[271,140],[275,143],[278,145],[282,147],[285,148],[288,149],[292,150],[296,151],[297,152],[303,154],[306,155],[310,157],[314,159],[317,161],[320,163],[323,165],[327,166],[330,168],[332,169]]],
"hoshi-ice":[[[0,0],[5,3],[11,5],[16,6],[19,8],[23,9],[28,11],[32,12],[36,13],[41,15],[45,16],[48,17],[51,18],[56,20],[61,22],[69,25],[73,26],[76,28],[86,30],[90,31],[93,32],[105,34],[111,35],[115,36],[117,37],[118,38],[121,39],[129,41],[134,43],[140,44],[144,46],[149,48],[153,49],[157,50],[167,52],[172,54],[175,55],[182,58],[188,60],[193,61],[198,62],[203,63],[206,64],[215,66],[217,67],[225,69],[232,72],[235,73],[240,74],[255,77],[260,78],[263,79],[272,81],[277,83],[283,85],[289,86],[295,87],[305,89],[309,90],[316,92],[320,94]]],
"doshaburi":[[[0,0],[5,2],[10,4],[19,6],[23,7],[30,10],[36,12],[40,13],[44,14],[45,15],[49,17],[53,19],[59,21],[65,23],[66,24],[70,25],[76,26],[83,28],[89,30],[95,31],[101,33],[110,35],[118,37],[121,38],[127,40],[137,42],[144,44],[147,45],[152,46],[155,47],[160,48],[164,49],[170,51],[176,52],[177,53],[181,54],[185,55],[189,56],[195,57],[204,58],[207,59],[213,61],[219,62],[223,63],[226,65],[230,67],[237,69],[238,70],[239,71],[242,72],[252,74],[255,75],[262,76],[266,77],[272,79],[276,80],[280,82],[283,83],[289,84],[290,85],[292,86],[293,87],[294,88],[295,89],[296,90],[297,91],[298,92],[299,93],[300,94],[301,95],[303,96],[305,97],[306,98],[311,100],[317,103],[323,104],[326,105],[327,106],[330,107],[335,109],[350,113],[354,114],[357,115],[361,116],[365,117],[370,118],[374,119],[375,120]]],
"shiawase-no-tabi":[[[0,0],[8,1],[10,2],[17,5],[28,7],[34,8],[39,9],[42,10],[49,12],[52,13],[64,15],[70,16],[76,17],[81,19],[84,20],[87,21],[91,22],[100,25],[110,28],[115,29],[120,30],[123,32],[126,33],[130,34],[133,36],[136,37],[144,40],[148,42],[153,45],[157,46],[164,48],[171,50],[174,51],[180,52],[185,53],[190,54],[205,57],[208,58],[214,60],[219,62],[222,63],[226,64],[229,65],[234,66],[235,67],[238,68],[245,69],[248,70],[252,71],[255,72],[267,76],[271,77],[275,78],[281,80],[285,81],[290,83],[294,84],[297,85],[298,86],[300,87],[303,88],[306,89],[309,90],[311,91],[314,92],[316,93],[317,94],[318,95]]],
"hana-wo-matoite":[[[0,0],[4,1],[6,2],[7,3],[8,4],[13,5],[16,7],[19,8],[24,10],[27,11],[33,13],[38,14],[40,15],[43,16],[49,18],[54,20],[55,21],[57,22],[60,23],[63,24],[68,26],[73,28],[75,29],[82,30],[87,31],[90,32],[93,33],[96,34],[100,35],[102,36],[103,37],[105,38],[109,40],[114,41],[118,42],[121,43],[124,44],[127,45],[132,47],[137,49],[140,50],[146,52],[151,54],[155,56],[159,57],[162,58],[167,60],[168,61],[169,62],[171,63],[178,64],[181,65],[185,66],[188,67],[191,68],[194,71],[196,72],[201,73],[202,74],[204,75],[206,76]]],
"detective-megumi":[[[0,0],[3,2],[10,5],[13,6],[16,8],[19,9],[22,12],[25,15],[28,17],[32,19],[36,21],[39,23],[44,25],[54,28],[59,31],[64,35],[70,38],[79,41],[86,44],[87,45],[88,46],[93,49],[97,52],[101,55],[105,57],[110,59],[114,62],[117,63],[118,64],[119,65],[123,66],[128,68],[132,69],[137,71],[141,72],[144,74],[150,76],[155,78],[160,80],[163,82],[164,83],[165,84],[171,86],[176,88],[179,89],[187,91],[190,92],[196,93],[200,94],[204,97],[209,98],[213,99],[214,100],[219,101],[221,102],[226,105],[235,107],[239,109],[244,111],[246,113],[251,115],[256,118],[260,120],[264,122],[266,123],[273,125],[276,126],[279,128],[280,129],[283,130],[286,131],[291,133],[295,134],[302,136],[306,138],[308,140],[313,142],[317,146],[322,148],[324,149],[327,151],[332,153],[340,156],[343,159],[346,160],[350,163],[353,166],[360,168],[363,171],[370,173],[377,175],[380,177],[385,182],[388,183],[390,184],[396,186],[400,187],[404,190],[406,191]]],
"dollchestra-level-1":["paired"],
"hello-new-friends":["paired"]};

function parallelGroups(page, positions) {
  const ja = page.originalParagraphs, ko = page.paragraphs;
  if (positions === 'paired') return ja.map((line,i) => [[line], [ko[i]]]);
  if (!positions) return [[ja, ko]];
  return positions.map(([j,k], index) => {
    const end = positions[index+1] || [ja.length, ko.length];
    return [ja.slice(j,end[0]),ko.slice(k,end[1])];
  });
}

function createPage(page, positions) {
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
  for (const [original, translated] of parallelGroups(page, positions)) {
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
    const response = await fetch(entry.data + '?v=manual3', {cache: 'no-cache'});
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
    const pageBlocks = continuousPages ? sections.map((page,i) => createPage(page, readingPositions[entry.id]?.[i])) : [];
    if (continuousPages) content.replaceChildren(...pageBlocks);
    function showPart(next, navigate = false) {
      index = next;
      picker.value = String(index);
      if (!continuousPages) content.replaceChildren(createPage(sections[index], readingPositions[entry.id]?.[index]));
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
    const response = await fetch('data/library.json?v=manual3', {cache: 'no-cache'});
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
