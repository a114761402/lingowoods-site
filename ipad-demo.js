const ipadDemoDialog = document.querySelector('#ipad-demo');
const ipadDemoPanels = [...ipadDemoDialog.querySelectorAll('section')];
const ipadVoiceAudio = ipadDemoDialog.querySelector('#ipad-voice-audio');
let ipadVoicePanel = null;

function showConversationTurn(panel, lastVisible) {
  const turns = [...panel.querySelectorAll('.ipad-turn')];
  turns.forEach((turn, index) => {
    turn.hidden = index > lastVisible;
  });

  const next = panel.querySelector('[data-ipad-next]');
  if (next) next.textContent = lastVisible === turns.length - 1 ? '重新看对话' : '继续对话';
}

function setVoiceControls(panel, label, playing = false) {
  panel.querySelector('[data-ipad-listen-label]').textContent = label;
  panel.querySelector('[data-ipad-next]').disabled = playing;
}

function stopIpadVoice() {
  const panel = ipadVoicePanel;
  ipadVoicePanel = null;
  if (!panel) return;

  ipadVoiceAudio.pause();
  ipadVoiceAudio.removeAttribute('src');
  ipadVoiceAudio.load();
  setVoiceControls(panel, '播放对话');
}

function syncIpadVoice() {
  const panel = ipadVoicePanel;
  if (!panel || !ipadDemoDialog.open) return;

  const turns = [...panel.querySelectorAll('.ipad-turn')];
  const nextTurn = turns.findIndex(turn => Number(turn.dataset.start) > ipadVoiceAudio.currentTime);
  const lastVisible = nextTurn === -1 ? turns.length - 1 : Math.max(0, nextTurn - 1);
  if (!turns[lastVisible].hidden) return;
  showConversationTurn(panel, lastVisible);
  ipadDemoDialog.scrollTop = ipadDemoDialog.scrollHeight;
}

ipadVoiceAudio.addEventListener('timeupdate', syncIpadVoice);
ipadVoiceAudio.addEventListener('ended', () => {
  syncIpadVoice();
  const panel = ipadVoicePanel;
  stopIpadVoice();
  if (panel) setVoiceControls(panel, '重播对话');
});
ipadVoiceAudio.addEventListener('error', () => {
  const panel = ipadVoicePanel;
  if (!panel) return;
  stopIpadVoice();
  panel.querySelector('.ipad-dialog-status').textContent = '暂时无法播放，可以点「继续对话」阅读。';
});
ipadDemoDialog.addEventListener('close', stopIpadVoice);

for (const trigger of document.querySelectorAll('[data-ipad-demo]')) {
  trigger.addEventListener('click', () => {
    const target = 'ipad-' + trigger.dataset.ipadDemo;
    const activePanel = ipadDemoPanels.find(panel => panel.id === target);
    if (!activePanel) return;

    stopIpadVoice();
    for (const panel of ipadDemoPanels) panel.hidden = panel !== activePanel;
    showConversationTurn(activePanel, 0);
    if (activePanel.querySelector('[data-ipad-listen]')) {
      setVoiceControls(activePanel, '播放对话');
      activePanel.querySelector('.ipad-dialog-status').textContent = '';
    }
    ipadDemoDialog.setAttribute('aria-labelledby', target + '-title');
    ipadDemoDialog.showModal();
    ipadDemoDialog.scrollTop = 0;
    activePanel.querySelector('h3').focus({ preventScroll: true });
  });
}

for (const next of ipadDemoDialog.querySelectorAll('[data-ipad-next]')) {
  next.addEventListener('click', () => {
    const panel = next.closest('section');
    stopIpadVoice();
    const turns = [...panel.querySelectorAll('.ipad-turn')];
    const nextIndex = turns.findIndex(turn => turn.hidden);
    showConversationTurn(panel, Math.max(0, nextIndex));
    ipadDemoDialog.scrollTop = nextIndex === -1 ? 0 : ipadDemoDialog.scrollHeight;
  });
}

for (const listen of ipadDemoDialog.querySelectorAll('[data-ipad-listen]')) {
  listen.addEventListener('click', async () => {
    const panel = listen.closest('section');
    if (ipadVoicePanel === panel && !ipadVoiceAudio.paused) {
      ipadVoiceAudio.pause();
      setVoiceControls(panel, '继续播放');
      return;
    }

    if (ipadVoicePanel !== panel) {
      showConversationTurn(panel, 0);
      panel.querySelector('.ipad-dialog-status').textContent = '';
      ipadVoicePanel = panel;
      ipadVoiceAudio.src = listen.dataset.ipadListen;
    }

    document.querySelector('#audio').pause();
    stopQuizReading();
    stopSentence();
    setVoiceControls(panel, '暂停播放', true);
    try {
      await ipadVoiceAudio.play();
    } catch (error) {
      if (error.name === 'AbortError' || ipadVoicePanel !== panel) return;
      stopIpadVoice();
      panel.querySelector('.ipad-dialog-status').textContent = '暂时无法播放，可以点「继续对话」阅读。';
    }
  });
}
