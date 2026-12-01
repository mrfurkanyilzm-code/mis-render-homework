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

function renderEntrySection(title, items, mapEntry) {
  if (!items?.length) return null;
  const sec = createSection(title);

  for (const rawItem of items) {
    const entry = mapEntry(rawItem);
    const item = el('div', 'cv-item');
    const row = el('div', 'cv-item-header');
    const left = el('div');
    left.appendChild(el('h3', 'cv-item-title', entry.heading));
    if (entry.subheading) {
      left.appendChild(el('div', 'cv-item-org', entry.subheading));
    }
    row.appendChild(left);
    if (entry.period) {
      row.appendChild(el('span', 'cv-item-period', entry.period));
    }
    item.appendChild(row);

    if (entry.description) {
      item.appendChild(el('p', 'cv-item-desc', entry.description));
    }
    if (entry.bullets?.length) {
      const ul = el('ul', 'cv-bullets');
      for (const bullet of entry.bullets) ul.appendChild(el('li', null, bullet));
      item.appendChild(ul);
    }
    if (entry.tags?.length) {
      const tags = el('div', 'tag-row');
      for (const tag of entry.tags) tags.appendChild(el('span', 'tag', tag));
      item.appendChild(tags);
    }
    sec.appendChild(item);
  }

  return sec;
}

function renderCV(data) {
  cvSheet.innerHTML = '';
  const {
    profile,
    education,
    experience,
    leadership,
    awards,
    projects,
    skills,
    certifications,
    languages,
    interests
  } = data;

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
  if (profile.phone) {
    const phone = el('a', null, profile.phone);
    phone.href = `tel:${profile.phone.replace(/\s+/g, '')}`;
    meta.appendChild(phone);
  }
  for (const link of profile.links || []) {
    if (!link?.url || !link?.label || !/^https?:\/\//i.test(link.url)) continue;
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

  // Education
  const eduSec = renderEntrySection('Education', education, (edu) => ({
    heading: edu.degree,
    subheading: [edu.institution, edu.location].filter(Boolean).join(' · '),
    period: edu.period,
    bullets: edu.highlights
  }));
  if (eduSec) cvSheet.appendChild(eduSec);

  // Experience
  const expSec = renderEntrySection('Experience', experience, (job) => ({
    heading: job.role,
    subheading: [job.organization, job.location].filter(Boolean).join(' · '),
    period: job.period,
    bullets: job.bullets
  }));
  if (expSec) cvSheet.appendChild(expSec);

  // Leadership & Extracurricular Activities
  const leadSec = renderEntrySection(
    'Leadership & Extracurricular Activities',
    leadership,
    (act) => ({
      heading: act.role,
      subheading: [act.organization, act.location].filter(Boolean).join(' · '),
      period: act.period,
      bullets: act.bullets
    })
  );
  if (leadSec) cvSheet.appendChild(leadSec);

  // Awards & Case Competitions
  const awardSec = renderEntrySection('Awards and Case Competitions', awards, (award) => ({
    heading: award.title,
    subheading: [award.organization, award.role].filter(Boolean).join(' · '),
    period: award.period,
    bullets: award.bullets
  }));
  if (awardSec) cvSheet.appendChild(awardSec);

  // Projects (optional)
  const projSec = renderEntrySection('Projects', projects, (proj) => ({
    heading: proj.name,
    period: proj.period,
    description: proj.description,
    bullets: proj.highlights,
    tags: proj.stack
  }));
  if (projSec) cvSheet.appendChild(projSec);

  // Technical Skills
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

  // Certifications, Languages & Interests
  if (certifications?.length || languages?.length || interests?.length) {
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

    if (interests?.length) {
      const sec = createSection('Interests');
      const tags = el('div', 'tag-row');
      for (const item of interests) tags.appendChild(el('span', 'tag', item));
      sec.appendChild(tags);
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
