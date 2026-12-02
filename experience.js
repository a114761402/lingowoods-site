const experience = document.querySelector('#practice');
const sentenceAudio = experience.querySelector('#experience-audio');
const audioError = experience.querySelector('#experience-audio-error');
const storyAudio = document.querySelector('#audio');
const questionAudio = document.querySelector('#quiz-audio');
const translationToggle = experience.querySelector('#experience-translation');
const translations = [...experience.querySelectorAll('.experience-translation')];
const definitions = { rakes: '耙子（复数）', pebble: '小石子' };
const collection = new Map();
const wordButtons = [...experience.querySelectorAll('[data-word]')];
const definitionCard = experience.querySelector('#experience-definition');
const saveWord = experience.querySelector('#experience-save');
const wordList = experience.querySelector('#experience-word-list');
const saveStatus = experience.querySelector('#experience-save-status');
let selectedWord;
let playingButton;
let playRequest = 0;

function stopSentence() {
  playRequest += 1;
  sentenceAudio.pause();
  playingButton?.setAttribute('aria-pressed', 'false');
  playingButton = undefined;
}

translationToggle.addEventListener('click', () => {
  const show = translationToggle.getAttribute('aria-pressed') === 'false';
  translationToggle.setAttribute('aria-pressed', String(show));
  translationToggle.textContent = show ? '隐藏中文' : '显示中文';
  for (const line of translations) line.hidden = !show;
});

for (const button of experience.querySelectorAll('[data-line]')) {
  button.addEventListener('click', async () => {
    const toggledOff = playingButton === button;
    stopSentence();
    audioError.textContent = '';
    if (toggledOff) return;
    storyAudio.pause();
    questionAudio.pause();
    playingButton = button;
    button.setAttribute('aria-pressed', 'true');
    const request = playRequest;
    sentenceAudio.src = `assets/reader/${button.dataset.line}.m4a`;
    try {
      await sentenceAudio.play();
    } catch {
      if (request !== playRequest) return;
      stopSentence();
      audioError.textContent = '暂时无法播放，请再试一次。';
    }
  });
}

sentenceAudio.addEventListener('ended', stopSentence);
storyAudio.addEventListener('play', stopSentence);
questionAudio.addEventListener('play', stopSentence);
sentenceAudio.addEventListener('play', stopQuizReading);

for (const button of wordButtons) {
  button.addEventListener('click', () => {
    selectedWord = button.dataset.word;
    for (const wordButton of wordButtons) wordButton.setAttribute('aria-pressed', String(wordButton === button));
    experience.querySelector('#experience-term').textContent = selectedWord;
    experience.querySelector('#experience-meaning').textContent = definitions[selectedWord];
    button.closest('li').append(definitionCard);
    definitionCard.hidden = false;
    updateSaveButton();
  });
}

function updateSaveButton() {
  const saved = collection.has(selectedWord);
  saveWord.textContent = saved ? '已收藏 · 移除' : '加入生词本';
}

function renderWordList() {
  experience.querySelector('#experience-empty').hidden = collection.size > 0;
  wordList.replaceChildren();
  for (const [word, mastered] of collection) {
    const item = document.createElement('li');
    const text = document.createElement('div');
    const term = document.createElement('strong');
    term.lang = 'en';
    term.textContent = word;
    const meaning = document.createElement('p');
    meaning.textContent = definitions[word];
    text.append(term, meaning);
    const review = document.createElement('button');
    review.type = 'button';
    review.className = 'experience-chip';
    review.setAttribute('aria-pressed', String(mastered));
    review.textContent = mastered ? '已掌握' : '我认识了';
    review.addEventListener('click', () => {
      const nowMastered = !collection.get(word);
      collection.set(word, nowMastered);
      review.setAttribute('aria-pressed', String(nowMastered));
      review.textContent = nowMastered ? '已掌握' : '我认识了';
      saveStatus.textContent = `${word}${nowMastered ? '已标记为已掌握' : '移回待复习'}`;
    });
    item.append(text, review);
    wordList.append(item);
  }
}

saveWord.addEventListener('click', () => {
  const saved = collection.has(selectedWord);
  if (saved) collection.delete(selectedWord);
  else collection.set(selectedWord, false);
  updateSaveButton();
  renderWordList();
  saveStatus.textContent = `${selectedWord}${saved ? '已移出生词本' : '已加入生词本'}`;
});

const flowerQuestion = experience.querySelector('#experience-question');
const flowerFeedback = experience.querySelector('#experience-answer');
flowerQuestion.addEventListener('submit', event => {
  event.preventDefault();
  const correct = new FormData(flowerQuestion).get('pond-answer') === 'pebble';
  flowerFeedback.textContent = correct ? '答对了！旅人把一颗小石子扔进了水里。' : '再试一次。听听第三句，看看旅人捡起了什么。';
  if (!correct) return;
  flowerQuestion.hidden = true;
  experience.querySelector('#experience-flower').hidden = false;
  experience.querySelector('#experience-flower-count').textContent = '1 朵花';
  flowerFeedback.tabIndex = -1;
  flowerFeedback.focus({ preventScroll: true });
});
flowerQuestion.addEventListener('change', () => { flowerFeedback.textContent = ''; });
