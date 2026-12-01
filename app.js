(() => {
  let apiKey = '';
  let busy = false;
  const history = [];
  const $ = id => document.getElementById(id);
  const modal = $('settingsModal'), input = $('prompt'), messagesEl = $('messages'), welcome = $('welcome'), send = $('send'), toast = $('toast');

  function notify(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  function settings() { modal.hidden = false; $('apiKey').value = apiKey; $('model').focus(); }
  function closeSettings() { modal.hidden = true; }
  $('headerSettings').addEventListener('click', settings);
  $('openSettings').addEventListener('click', settings);
  $('closeSettings').addEventListener('click', closeSettings);
  modal.addEventListener('click', e => { if (e.target === modal) closeSettings(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSettings();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); resetChat(); }
  });
  $('toggleKey').addEventListener('click', () => {
    const field = $('apiKey'); field.type = field.type === 'password' ? 'text' : 'password'; $('toggleKey').textContent = field.type === 'password' ? 'Show' : 'Hide';
  });
  $('saveSettings').addEventListener('click', () => {
    const value = $('apiKey').value.trim();
    if (!value) { notify('Add an API key to get started.'); $('apiKey').focus(); return; }
    apiKey = value; closeSettings(); notify('You’re all set. What’s on your mind?'); input.focus();
  });
  $('clearKey').addEventListener('click', () => { apiKey = ''; $('apiKey').value = ''; notify('API key removed from this session.'); });

  function addMessage(role, content) {
    const row = document.createElement('div'); row.className = `message ${role}`;
    if (role === 'assistant') { const avatar = document.createElement('div'); avatar.className = 'message-avatar'; avatar.textContent = '✳'; row.append(avatar); }
    const bubble = document.createElement('div'); bubble.className = 'bubble'; bubble.textContent = content; row.append(bubble); messagesEl.append(row); row.scrollIntoView({ behavior: 'smooth', block: 'end' }); return bubble;
  }
  async function submit(text) {
    text = (text || input.value).trim();
    if (!text || busy) return;
    if (!apiKey) { settings(); notify('Add your FreeLLMAPI unified key to start chatting.'); return; }
    input.value = ''; input.style.height = 'auto'; welcome.hidden = true; history.push({ role: 'user', content: text }); addMessage('user', text);
    const bubble = addMessage('assistant', ''); bubble.innerHTML = '<div class="typing"><span></span><span></span><span></span></div>';
    busy = true; send.disabled = true;
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ apiKey, model: $('model').value, messages: history }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
      const reply = data.reply || 'I wasn’t able to come up with a response. Try asking again?';
      history.push({ role: 'assistant', content: reply }); bubble.textContent = reply;
    } catch (error) {
      history.pop(); bubble.textContent = error.message || 'Something went wrong. Check your connection and try again.';
      if (/api key|incorrect|unauthorized|authentication/i.test(error.message)) settings();
    } finally { busy = false; send.disabled = false; input.focus(); }
  }
  function resetChat() {
    history.length = 0; messagesEl.replaceChildren(); welcome.hidden = false; input.value = ''; input.focus();
  }
  $('newChat').addEventListener('click', resetChat);
  send.addEventListener('click', () => submit());
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 150)}px`; });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
  document.querySelectorAll('.suggestion').forEach(button => button.addEventListener('click', () => submit(button.dataset.prompt)));
})();
