const stories = {
  zh: {
    title: '买椟还珠',
    excerpt: '商人正要把匣子包起来，客人却请他等一等。客人掀开盖子，轻轻取出珍珠，放回商人的掌心。',
    label: '中文故事朗读'
  },
  en: {
    title: 'The Moon in the Pond',
    excerpt: 'That evening, people with rakes crowded round a village pond. They thought the moon had fallen into the water.',
    translation: '那天傍晚，一群人拿着耙子挤在村里的池塘边。他们以为月亮掉进了水里。',
    label: '英文故事朗读'
  },
  nl: {
    title: 'De laatste broden van Franeker',
    excerpt: 'Die middag stonden twee meisjes bij de oven. De bakker haalde zijn laatste twee broden uit de oven.',
    translation: '那天下午，两个女孩站在烤炉旁。面包师从烤炉里拿出最后两个面包。',
    label: '荷兰语故事朗读'
  },
  sv: {
    title: 'Blåbär i skogen',
    excerpt: 'En lördag går Alva till skogen med pappa. Hon har en liten hink och vill plocka blåbär.',
    translation: '一个星期六，阿尔娃和爸爸去森林。她拿着一个小桶，想摘蓝莓。',
    label: '瑞典语故事朗读'
  }
};

const tabs = Array.from(document.querySelectorAll('#sample [role="tab"]'));
const panel = document.querySelector('#story-panel');
const title = document.querySelector('#story-title');
const excerpt = document.querySelector('#story-excerpt');
const audio = document.querySelector('#audio');
const gloss = document.querySelector('#gloss');
const translation = document.querySelector('#translation');
let active = 'zh';

function setSampleTranslation(show) {
  translation.hidden = !show;
  gloss.textContent = show ? '隐藏中文' : '显示中文';
  gloss.setAttribute('aria-expanded', String(show));
}

gloss.addEventListener('click', () => setSampleTranslation(translation.hidden));

function selectLanguage(button, focus = false) {
  active = button.dataset.lang;
  const story = stories[active];
  const lang = active === 'zh' ? 'zh-Hans' : active;
  for (const tab of tabs) {
    tab.setAttribute('aria-selected', String(tab === button));
    tab.tabIndex = tab === button ? 0 : -1;
  }
  if (focus) button.focus();
  panel.setAttribute('aria-labelledby', button.id);
  title.textContent = story.title;
  title.lang = lang;
  excerpt.textContent = story.excerpt;
  excerpt.lang = lang;
  gloss.hidden = !story.translation;
  translation.textContent = story.translation ?? '';
  setSampleTranslation(Boolean(story.translation));
  audio.pause();
  audio.src = 'assets/preview-' + active + '.m4a';
  audio.setAttribute('aria-label', story.label);
}

function switchTrialLanguage(button, focus = false) {
  if (button.dataset.lang !== active) {
    selectLanguage(button, focus);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', active);
    window.history.replaceState(window.history.state, '', url);
  } else if (focus) {
    button.focus();
  }
}

const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
const requestedTab = tabs.find(tab => tab.dataset.lang === requestedLanguage);
if (requestedTab && requestedLanguage !== active) selectLanguage(requestedTab);

for (const tab of tabs) {
  tab.addEventListener('click', () => switchTrialLanguage(tab));
  tab.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(tab);
    const order = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!(event.key in order)) return;
    event.preventDefault();
    switchTrialLanguage(tabs[order[event.key]], true);
  });
}
