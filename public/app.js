const cvSheet = document.getElementById('cv-sheet');
const topbarName = document.getElementById('topbar-name');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const themeLabel = document.getElementById('theme-label');
const printBtn = document.getElementById('print-btn');

const chatPanel = document.getElementById('chat-panel');
const openChatBtn = document.getElementById('open-chat-btn');
const closeChatBtn = document.getElementById('close-chat-btn');
const clearChatBtn = document.getElementById('clear-chat-btn');
const chatPrompts = document.getElementById('chat-prompts');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');

let resumeData = null;
let chatHistory = [];
let isSending = false;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

/* ---------------- Theme ---------------- */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('cv-theme', theme);
  const isDark = theme === 'dark';
  themeIcon.textContent = isDark ? '☀' : '☾';
  themeLabel.textContent = isDark ? 'Light' : 'Dark';
}

const savedTheme = localStorage.getItem('cv-theme');
const preferredDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
applyTheme(savedTheme || (preferredDark ? 'dark' : 'light'));

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

printBtn.addEventListener('click', () => window.print());

/* ---------------- Mobile Drawer ---------------- */
openChatBtn?.addEventListener('click', () => {
  chatPanel.classList.add('is-open');
  chatInput.focus();
});

closeChatBtn?.addEventListener('click', () => {
  chatPanel.classList.remove('is-open');
});

/* ---------------- CV Rendering ---------------- */
function createSection(title) {
  const section = el('section', 'cv-section');
  section.appendChild(el('h2', 'cv-section-title', title));
  return section;
}

function renderCV(data) {
  cvSheet.innerHTML = '';
  const { profile, education, experience, projects, skills, certifications, languages } = data;

  document.title = `${profile.name} — Interactive CV & AI Assistant`;
  topbarName.textContent = profile.name;

  // Header
  const header = el('header', 'cv-header');
  if (profile.availability) {
    header.appendChild(el('div', 'cv-availability', profile.availability));
  }
  header.appendChild(el('h1', 'cv-name', profile.name));
  header.appendChild(el('p', 'cv-title', profile.title));

  const meta = el('div', 'cv-meta');
  if (profile.location) meta.appendChild(el('span', null, profile.location));
  if (profile.email) {
    const mail = el('a', null, profile.email);
    mail.href = `mailto:${profile.email}`;
    meta.appendChild(mail);
  }
  for (const link of profile.links || []) {
    if (!link?.url || !link?.label) continue;
    const anchor = el('a', null, link.label);
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    meta.appendChild(anchor);
  }
  header.appendChild(meta);

  if (profile.summary) {
    header.appendChild(el('p', 'cv-summary', profile.summary));
  }
  cvSheet.appendChild(header);

  // Experience
  if (experience?.length) {
    const sec = createSection('Experience');
    for (const job of experience) {
      const item = el('div', 'cv-item');
      const row = el('div', 'cv-item-header');
      const left = el('div');
      left.appendChild(el('h3', 'cv-item-title', job.role));
      left.appendChild(
        el('div', 'cv-item-org', [job.organization, job.location].filter(Boolean).join(' · '))
      );
      row.appendChild(left);
      row.appendChild(el('span', 'cv-item-period', job.period));
      item.appendChild(row);

      if (job.bullets?.length) {
        const ul = el('ul', 'cv-bullets');
        for (const bullet of job.bullets) ul.appendChild(el('li', null, bullet));
        item.appendChild(ul);
      }
      sec.appendChild(item);
    }
    cvSheet.appendChild(sec);
  }

  // Projects
  if (projects?.length) {
    const sec = createSection('Projects');
    for (const proj of projects) {
      const item = el('div', 'cv-item');
      const row = el('div', 'cv-item-header');
      row.appendChild(el('h3', 'cv-item-title', proj.name));
      if (proj.period) row.appendChild(el('span', 'cv-item-period', proj.period));
      item.appendChild(row);

      if (proj.description) item.appendChild(el('p', 'cv-item-desc', proj.description));

      if (proj.highlights?.length) {
        const ul = el('ul', 'cv-bullets');
        for (const h of proj.highlights) ul.appendChild(el('li', null, h));
        item.appendChild(ul);
      }

      if (proj.stack?.length) {
        const tags = el('div', 'tag-row');
        for (const tech of proj.stack) tags.appendChild(el('span', 'tag', tech));
        item.appendChild(tags);
      }
      sec.appendChild(item);
    }
    cvSheet.appendChild(sec);
  }

  // Education
  if (education?.length) {
    const sec = createSection('Education');
    for (const edu of education) {
      const item = el('div', 'cv-item');
      const row = el('div', 'cv-item-header');
      const left = el('div');
      left.appendChild(el('h3', 'cv-item-title', edu.degree));
      left.appendChild(
        el('div', 'cv-item-org', [edu.institution, edu.gpa ? `GPA: ${edu.gpa}` : ''].filter(Boolean).join(' · '))
      );
      row.appendChild(left);
      row.appendChild(el('span', 'cv-item-period', edu.period));
      item.appendChild(row);

      if (edu.highlights?.length) {
        const ul = el('ul', 'cv-bullets');
        for (const h of edu.highlights) ul.appendChild(el('li', null, h));
        item.appendChild(ul);
      }
      sec.appendChild(item);
    }
    cvSheet.appendChild(sec);
  }

  // Skills
  if (skills?.length) {
    const sec = createSection('Technical Skills');
    const grid = el('div', 'skills-grid');
    for (const group of skills) {
      const wrap = el('div');
      wrap.appendChild(el('div', 'skill-group-label', group.category));
      const tags = el('div', 'tag-row');
      for (const s of group.items || []) tags.appendChild(el('span', 'tag', s));
      wrap.appendChild(tags);
      grid.appendChild(wrap);
    }
    sec.appendChild(grid);
    cvSheet.appendChild(sec);
  }

  // Certifications & Languages
  if (certifications?.length || languages?.length) {
    const twoCol = el('div', 'two-col-meta');

    if (certifications?.length) {
      const sec = createSection('Certifications');
      const ul = el('ul', 'cv-bullets');
      for (const c of certifications) ul.appendChild(el('li', null, c));
      sec.appendChild(ul);
      twoCol.appendChild(sec);
    }

    if (languages?.length) {
      const sec = createSection('Languages');
      const ul = el('ul', 'cv-bullets');
      for (const l of languages) ul.appendChild(el('li', null, `${l.name} — ${l.level}`));
      sec.appendChild(ul);
      twoCol.appendChild(sec);
    }

    cvSheet.appendChild(twoCol);
  }
}

/* ---------------- Safe Markdown-lite Formatter ---------------- */
function appendInlineFormatted(parent, text) {
  // Supports **bold** and `code` safely via DOM nodes
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parent.appendChild(el('strong', null, token.slice(2, -2)));
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parent.appendChild(el('code', null, token.slice(1, -1)));
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

function renderFormattedReply(container, markdownText) {
  const lines = markdownText.split(/\r?\n/);
  let currentList = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      currentList = null;
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!currentList) {
        currentList = document.createElement('ul');
        container.appendChild(currentList);
      }
      const li = document.createElement('li');
      appendInlineFormatted(li, bulletMatch[1]);
      currentList.appendChild(li);
    } else {
      currentList = null;
      const p = document.createElement('p');
      appendInlineFormatted(p, line);
      container.appendChild(p);
    }
  }
}

/* ---------------- Chat Logic ---------------- */
function appendMessage(role, text, { isError = false } = {}) {
  const cls = role === 'user' ? 'msg msg-user' : `msg msg-bot${isError ? ' msg-error' : ''}`;
  const bubble = el('div', cls);

  if (role === 'user') {
    bubble.textContent = text;
  } else {
    renderFormattedReply(bubble, text);
  }

  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

function addWelcomeMessage() {
  const candidate = resumeData?.profile?.name || 'this candidate';
  appendMessage(
    'model',
    `Hi! I’m the AI assistant for **${candidate}**. Ask me anything about their education, technical skills, projects, or experience.`
  );
}

function renderSuggestedPrompts(prompts) {
  chatPrompts.innerHTML = '';
  for (const promptText of prompts || []) {
    const chip = el('button', 'prompt-chip', promptText);
    chip.type = 'button';
    chip.addEventListener('click', () => {
      if (isSending) return;
      sendMessage(promptText);
    });
    chatPrompts.appendChild(chip);
  }
}

function showTypingIndicator() {
  const bubble = el('div', 'msg msg-bot');
  const dots = el('div', 'typing-dots');
  dots.append(el('span'), el('span'), el('span'));
  bubble.appendChild(dots);
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

async function sendMessage(rawText) {
  const message = rawText.trim();
  if (!message || isSending) return;

  isSending = true;
  chatSendBtn.disabled = true;
  chatInput.value = '';
  chatInput.style.height = 'auto';

  appendMessage('user', message);
  const typingBubble = showTypingIndicator();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history: chatHistory })
    });

    const data = await res.json().catch(() => ({}));
    typingBubble.remove();

    if (!res.ok) {
      appendMessage('model', data.error || 'Could not reach the AI assistant.', { isError: true });
      return;
    }

    const reply = data.reply;
    appendMessage('model', reply);
    chatHistory.push({ role: 'user', text: message });
    chatHistory.push({ role: 'model', text: reply });
    if (chatHistory.length > 10) {
      chatHistory = chatHistory.slice(-10);
    }
  } catch {
    typingBubble.remove();
    appendMessage('model', 'Network error while contacting the server. Please try again.', {
      isError: true
    });
  } finally {
    isSending = false;
    chatSendBtn.disabled = false;
    chatInput.focus();
  }
}

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage(chatInput.value);
});

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage(chatInput.value);
  }
});

chatInput.addEventListener('input', () => {
  chatInput.style.height = 'auto';
  chatInput.style.height = `${Math.min(chatInput.scrollHeight, 110)}px`;
});

clearChatBtn.addEventListener('click', () => {
  chatHistory = [];
  chatMessages.innerHTML = '';
  addWelcomeMessage();
});

/* ---------------- Bootstrap ---------------- */
async function init() {
  try {
    const res = await fetch('/api/resume');
    if (!res.ok) throw new Error('Failed to load resume');
    resumeData = await res.json();
    renderCV(resumeData);
    renderSuggestedPrompts(resumeData.suggestedPrompts);
    addWelcomeMessage();
  } catch {
    cvSheet.innerHTML = '';
    cvSheet.appendChild(
      el('p', 'loading-state', 'Failed to load resume data. Please refresh the page.')
    );
  }
}

init();
