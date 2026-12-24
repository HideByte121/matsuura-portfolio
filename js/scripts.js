'use strict';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function imageBlock(src, alt, className, { loading = 'lazy', fallback = '画像準備中' } = {}) {
  const block = element('div', className);
  const placeholder = () => block.replaceChildren(element('span', 'image-placeholder', fallback));
  if (typeof src !== 'string' || !src.trim()) {
    placeholder();
    return block;
  }
  const image = element('img');
  image.alt = alt;
  image.loading = loading;
  image.addEventListener('error', placeholder, { once: true });
  image.src = src;
  block.append(image);
  return block;
}

function youtubeId(work) {
  return /^[a-zA-Z0-9_-]{11}$/.test(work.youtubeId || '') ? work.youtubeId : null;
}

function videoBlock(work, id) {
  const block = element('div', 'work-video');
  const frame = element('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`;
  frame.title = `${work.title}のプレイ動画（YouTube）`;
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  block.append(frame);
  return block;
}

function nativeVideoBlock(src, poster, title) {
  const block = element('div', 'native-video');
  const video = element('video');
  video.src = src;
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  if (poster) video.poster = poster;
  video.setAttribute('aria-label', title);
  const fallback = element('a', 'video-fallback', 'MP4を開く ↗');
  fallback.href = src;
  fallback.target = '_blank';
  fallback.rel = 'noopener';
  fallback.setAttribute('aria-label', title + 'をMP4で開く（新しいタブ）');
  block.append(video, fallback);
  return block;
}

const workById = id => works.find(work => work.id === id);
const selectedWork = new URLSearchParams(location.search).get('work');

function workThumbnail(work, className, loading) {
  const id = youtubeId(work);
  const thumbnail = work.thumbnail || (id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : '');
  return imageBlock(thumbnail, '', className, {
    loading, fallback: id || work.videoSrc ? '動画あり' : work.title
  });
}

function hasTeamRole(work) {
  return work.role && work.teamSize?.includes('チーム制作');
}

function teamRole(work) {
  const role = element('span', 'team-role');
  role.append(element('span', 'role-label', '担当'), element('strong', '', work.role));
  return role;
}

function setupSelector(menu) {
  const ordered = featuredWorkIds.map(workById).filter(Boolean);
  const preview = document.querySelector('#preview');
  const count = document.querySelector('#workCount');
  const number = n => String(n).padStart(2, '0');

  function select(index) {
    const work = ordered[index];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    count.textContent = number(index + 1) + ' / ' + number(ordered.length);
    const link = element('a', 'preview-link');
    link.href = 'work.html?id=' + encodeURIComponent(work.id);
    link.setAttribute('aria-label', work.title + 'の詳細を見る');
    const media = workThumbnail(work, 'preview-media', 'eager');
    const caption = element('div', 'preview-caption');
    caption.append(element('span', 'tools', work.tools), element('span', 'detail-label', '詳細を見る →'));
    link.append(media, caption);
    const summary = element('p', '', work.summary);
    preview.replaceChildren(link, summary);
    if (hasTeamRole(work)) preview.append(teamRole(work));
    else if (work.role) summary.append(work.role + 'を担当しました。');
  }

  const buttons = ordered.map((work, i) => {
    const button = element('button');
    const title = element('span', '', work.title);
    const term = workTerms.find(item => item.ids.includes(work.id));
    const people = work.teamSize?.split('（')[0];
    title.append(element('small', '', [term?.label, people].filter(Boolean).join(' ／ ')));
    button.append(title);
    button.type = 'button';
    button.setAttribute('aria-controls', 'preview');
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = (i + step + buttons.length) % buttons.length;
      buttons[next].focus();
      select(next);
    });
    menu.append(button);
    return button;
  });
  if (buttons.length) select(Math.max(0, ordered.findIndex(work => work.id === selectedWork)));
}

function renderArchive(archive) {
  const remaining = new Set(works);
  function addGroup(label, entries) {
    if (!entries.length) return;
    const group = element('section', 'archive-term');
    const list = element('ul');
    group.append(element('h3', '', label), list);
    for (const work of entries) {
      remaining.delete(work);
      const item = element('li');
      const link = element('a', 'archive-link');
      link.href = 'work.html?id=' + encodeURIComponent(work.id);
      if (work.id === selectedWork) link.classList.add('last-viewed');
      const info = element('div');
      info.append(element('strong', '', work.title), element('small', '', work.tools));
      if (hasTeamRole(work)) info.append(teamRole(work));
      const arrow = element('span', '', '→');
      arrow.setAttribute('aria-hidden', 'true');
      link.append(workThumbnail(work, 'archive-thumb', 'lazy'), info, arrow);
      item.append(link);
      list.append(item);
    }
    archive.append(group);
  }
  for (const term of workTerms) {
    addGroup(term.label, term.ids.map(workById).filter(work => remaining.has(work)));
  }
  addGroup('その他の作品', [...remaining]);
}

const menu = document.querySelector('#workMenu .featured');
if (menu) setupSelector(menu);
const archive = document.querySelector('#workArchive');
if (archive) renderArchive(archive);

function renderWork(detail, work) {
  const header = element('header', 'detail-header');
  header.append(element('h1', 'detail-title', work.title), element('p', 'detail-summary', work.summary));
  const facts = element('dl', 'detail-facts');
  const term = workTerms.find(item => item.ids.includes(work.id));
  [['担当', work.role], ['使用技術', work.tools], ['制作人数', work.teamSize], ['制作時期', term?.label], ['制作期間', work.period]].forEach(([label, value]) => {
    if (!value) return;
    const row = element('div', label === '担当' && hasTeamRole(work) ? 'team-role' : '');
    row.append(element('dt', '', label), element('dd', '', value));
    facts.append(row);
  });
  if (facts.childElementCount) header.append(facts);

  const gallery = element('section', 'work-gallery');
  const id = youtubeId(work);
  const mediaLabel = work.videoLabel || (work.videoSrc || id ? 'プレイ動画' : '作品画像');
  gallery.append(element('h2', '', mediaLabel));
  if (work.videoCaption) gallery.append(element('p', 'video-caption', work.videoCaption));
  if (work.technicalNotes?.length) {
    const jump = element('a', 'implementation-link', '実装の工夫を見る ↓');
    jump.href = '#implementation';
    header.append(jump);
  }
  detail.append(header);

  if (work.videoSrc) {
    gallery.append(nativeVideoBlock(work.videoSrc, work.thumbnail, work.title + 'の' + mediaLabel));
  } else if (id) {
    gallery.append(videoBlock(work, id));
    const fallback = element('a', 'video-fallback', 'YouTubeで見る ↗');
    fallback.href = `https://www.youtube.com/watch?v=${id}`;
    fallback.target = '_blank';
    fallback.rel = 'noopener noreferrer';
    fallback.setAttribute('aria-label', 'YouTubeで見る（新しいタブで開く）');
    gallery.append(fallback);
  }
  const images = (work.images || []).filter(src => typeof src === 'string' && src.trim());
  if (!images.length && !work.videoSrc && !id) images.push(work.thumbnail || '');
  images.forEach((src, index) => gallery.append(imageBlock(src, `${work.title}の画像 ${index + 1}`, 'detail-image')));
  detail.append(gallery);
  const overview = element('section', 'detail-section');
  overview.append(element('h2', '', '概要'), element('p', 'prose', work.description));
  const highlights = element('section', 'detail-section');
  highlights.append(element('h2', '', '工夫した点'), element('p', 'prose', work.highlights));
  detail.append(overview, highlights);
  if (work.technicalNotes?.length) {
    const technical = element('section', 'detail-section technical-notes');
    technical.id = 'implementation';
    technical.append(element('h2', '', '実装の工夫'));
    work.technicalNotes.forEach(note => {
      const section = element('section', 'technical-note');
      section.append(element('h3', '', note.title));
      const explanation = element('dl', 'technical-explanation');
      [['課題・狙い', note.problem], ['こう実装した', note.approach], ['工夫のポイント', note.point]].forEach(([label, text]) => {
        const row = element('div');
        row.append(element('dt', '', label), element('dd', '', text));
        explanation.append(row);
      });
      section.append(explanation);
      if (note.snippets?.length) {
        const disclosure = element('details', 'code-disclosure');
        disclosure.append(element('summary', '', note.codeLabel || '関連するコードを見る'));
        note.snippets.forEach(snippet => {
          disclosure.append(element('p', 'source-caption', snippet.source));
          const pre = element('pre', 'source-code');
          pre.tabIndex = 0;
          pre.setAttribute('aria-label', snippet.source + 'のコード抜粋');
          const code = element('code', 'language-' + (snippet.language || 'cpp'));
          const start = snippet.highlight ? snippet.code.indexOf(snippet.highlight) : -1;
          if (start >= 0) {
            code.append(snippet.code.slice(0, start), element('mark', '', snippet.highlight),
              snippet.code.slice(start + snippet.highlight.length));
          } else {
            code.textContent = snippet.code;
          }
          pre.append(code);
          disclosure.append(pre);
        });
        section.append(disclosure);
      }
      technical.append(section);
    });
    detail.append(technical);
  }
  const attacks = (work.bossAttacks || []).filter(attack =>
    attack.title?.trim() && attack.description?.trim() && (attack.image?.trim() || attack.videoSrc?.trim())
  );
  if (attacks.length) {
    const section = element('section', 'detail-section');
    section.append(element('h2', '', 'ボスの攻撃'));
    attacks.forEach(attack => {
      const entry = element('section', 'technical-note');
      entry.append(element('h3', '', attack.title), element('p', '', attack.description));
      if (attack.videoSrc?.trim()) {
        entry.append(nativeVideoBlock(attack.videoSrc, attack.image, attack.title + 'の動画'));
      } else {
        entry.append(imageBlock(attack.image, attack.title + 'の画像', 'detail-image'));
      }
      section.append(entry);
    });
    detail.append(section);
  }
  const links = element('div', 'work-links');
  (work.links || []).forEach(link => {
    let url;
    try { url = new URL(link.url); } catch { return; }
    if (!['https:', 'http:'].includes(url.protocol) || !link.label?.trim()) return;
    const anchor = element('a', 'button-link', `${link.label} ↗`);
    anchor.href = url.href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.setAttribute('aria-label', `${link.label}（新しいタブで開く）`);
    links.append(anchor);
  });
  if (links.childElementCount) detail.append(links);
}

const detail = document.querySelector('#workDetail');
if (detail) {
  const id = new URLSearchParams(window.location.search).get('id');
  const work = works.find(item => item.id === id);
  if (!work) {
    document.title = '作品が見つかりません | Portfolio';
    detail.append(element('h1', 'detail-title', '作品が見つかりません'), element('p', '', '作品一覧から作品を選び直してください。'));
  } else {
    document.title = `${work.title} | Portfolio`;
    renderWork(detail, work);
    const back = element('a', 'back-link bottom-back', '← 作品一覧に戻る');
    back.href = 'index.html?work=' + encodeURIComponent(work.id) + '#works';
    document.querySelectorAll('a[href="index.html#works"]').forEach(link => link.href = back.href);
    detail.append(back);
  }
}

const contact = document.querySelector('#contactDetails');
const email = portfolio.email.trim();
if (contact && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) {
  const link = element('a', 'button-link', 'メールする');
  link.href = `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}`;
  contact.replaceChildren(element('p', 'email-address', email), link);
}
