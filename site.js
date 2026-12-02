const stories = {
  zh: {
    title: '买椟还珠',
    excerpt: '商人正要把匣子包起来，客人却请他等一等。客人掀开盖子，轻轻取出珍珠，放回商人的掌心。',
    label: '中文故事朗读',
    question: '客人从匣子里取出了什么？',
    options: ['一颗珍珠', '一片叶子', '一枚戒指'],
    answer: 0,
    feedback: '答对了！客人取出了珍珠。'
  },
  en: {
    title: 'The Moon in the Pond',
    excerpt: 'That evening, people with rakes crowded round a village pond. They thought the moon had fallen into the water.',
    translation: '那天傍晚，一群人拿着耙子挤在村里的池塘边。他们以为月亮掉进了水里。',
    label: '英文故事朗读',
    question: 'What did the people think had fallen into the water?',
    options: ['A lamp', 'The moon', 'A star'],
    questionZh: '人们以为什么东西掉进了水里？',
    optionsZh: ['一盏灯', '月亮', '一颗星星'],
    answer: 1,
    feedback: '答对了！他们以为月亮掉进了水里。'
  },
  nl: {
    title: 'De laatste broden van Franeker',
    excerpt: 'Die middag stonden twee meisjes bij de oven. De bakker haalde zijn laatste twee broden uit de oven.',
    translation: '那天下午，两个女孩站在烤炉旁。面包师从烤炉里拿出最后两个面包。',
    label: '荷兰语故事朗读',
    question: 'Wat haalde de bakker uit de oven?',
    options: ['Twee appels', 'Een kom meel', 'Twee broden'],
    questionZh: '面包师从烤炉里拿出了什么？',
    optionsZh: ['两个苹果', '一碗面粉', '两个面包'],
    answer: 2,
    feedback: '答对了！面包师取出了两个面包。'
  },
  sv: {
    title: 'Blåbär i skogen',
    excerpt: 'En lördag går Alva till skogen med pappa. Hon har en liten hink och vill plocka blåbär.',
    translation: '一个星期六，阿尔娃和爸爸去森林。她拿着一个小桶，想摘蓝莓。',
    label: '瑞典语故事朗读',
    question: 'Vem följer med Alva?',
    options: ['Mamma', 'Pappa', 'Morfar'],
    questionZh: '谁和阿尔娃一起去？',
    optionsZh: ['妈妈', '爸爸', '外公'],
    answer: 1,
    feedback: '答对了！阿尔娃和爸爸一起去了森林。'
  }
};

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panel = document.querySelector('#story-panel');
const title = document.querySelector('#story-title');
const excerpt = document.querySelector('#story-excerpt');
const audio = document.querySelector('#audio');
const gloss = document.querySelector('#gloss');
const translation = document.querySelector('#translation');
const quiz = document.querySelector('#demo-quiz');
const question = document.querySelector('#question');
const options = Array.from(quiz.querySelectorAll('.option-text'));
const chineseButton = quiz.querySelector('#quiz-chinese');
const quizTranslations = [...quiz.querySelectorAll('.quiz-translation')];
const quizAudio = quiz.querySelector('#quiz-audio');
const quizAudioError = quiz.querySelector('#quiz-audio-error');
const readButtons = [...quiz.querySelectorAll('[data-quiz-read]')];
const feedback = document.querySelector('#feedback');
let active = 'zh';
let currentRead = null;
let readAttempt = 0;

function showQuizChinese(visible) {
  chineseButton.setAttribute('aria-expanded', String(visible));
  chineseButton.textContent = visible ? '收起中文' : '看中文';
  for (const text of quizTranslations) text.hidden = !visible;
}

function stopQuizReading() {
  readAttempt += 1;
  quizAudio.pause();
  currentRead?.setAttribute('aria-pressed', 'false');
  currentRead = null;
}

for (const button of readButtons) {
  button.addEventListener('click', () => {
    const toggledOff = currentRead === button;
    stopQuizReading();
    quizAudioError.textContent = '';
    if (toggledOff) return;
    audio.pause();
    currentRead = button;
    button.setAttribute('aria-pressed', 'true');
    const attempt = readAttempt;
    quizAudio.src = `assets/quiz/${active}-${button.dataset.quizRead}.m4a`;
    quizAudio.play().catch(() => {
      if (attempt !== readAttempt) return;
      stopQuizReading();
      quizAudioError.textContent = '暂时无法播放朗读，请再试一次。';
    });
  });
}
quizAudio.addEventListener('ended', stopQuizReading);
audio.addEventListener('play', stopQuizReading);
chineseButton.addEventListener('click', () => showQuizChinese(chineseButton.getAttribute('aria-expanded') === 'false'));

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
  gloss.open = false;
  translation.textContent = story.translation ?? '';
  audio.pause();
  stopQuizReading();
  quizAudioError.textContent = '';
  audio.src = 'assets/preview-' + active + '.m4a';
  audio.setAttribute('aria-label', story.label);
  quiz.reset();
  question.textContent = story.question;
  question.lang = lang;
  options.forEach((option, index) => {
    option.textContent = story.options[index];
    option.lang = lang;
  });
  chineseButton.hidden = !story.questionZh;
  showQuizChinese(false);
  quizTranslations[0].textContent = story.questionZh ?? '';
  quizTranslations.slice(1).forEach((text, index) => { text.textContent = story.optionsZh?.[index] ?? ''; });
  feedback.textContent = '';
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

quiz.addEventListener('submit', event => event.preventDefault());
quiz.addEventListener('change', () => {
  const answer = new FormData(quiz).get('answer');
  const story = stories[active];
  feedback.textContent = Number(answer) === story.answer ? story.feedback : '再试一次。可以回去听一听。';
});
