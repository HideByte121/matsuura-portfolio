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

const grid = document.querySelector('#worksGrid');
const featuredGrid = document.querySelector('#featuredWorks');

function workCard(work, featured) {
  const card = element('a', 'work-card');
  card.href = `work.html?id=${encodeURIComponent(work.id)}`;
  card.setAttribute('aria-label', work.title + 'の詳細を見る');
  const body = element('div', 'work-info');
  body.append(element('h3', '', work.title), element('p', 'work-tools', work.tools));
  body.append(element('p', 'work-summary', work.summary));
  if (featured && work.role) {
    const role = element('p', 'work-role');
    role.append(element('strong', '', '担当'), document.createTextNode(work.role));
    body.append(role);
  }
  body.append(element('span', 'detail-label', '詳細を見る →'));
  const id = youtubeId(work);
  const thumbnail = work.thumbnail || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
  const media = imageBlock(thumbnail, '', 'work-card-media', {
    loading: featured ? 'eager' : 'lazy',
    fallback: id || work.videoSrc ? 'プレイ動画あり' : '画像準備中'
  });
  card.append(media, body);
  return card;
}

if (grid && featuredGrid) {
  const featured = featuredWorkIds.map(id => works.find(work => work.id === id)).filter(Boolean);
  const otherWorks = works.filter(work => !featured.includes(work));
  featuredGrid.append(...featured.map(work => workCard(work, true)));
  grid.append(...otherWorks.map(work => workCard(work, false)));
}

function renderWork(detail, work) {
  const header = element('header', 'detail-header');
  header.append(element('h1', 'detail-title', work.title), element('p', 'detail-summary', work.summary));
  const facts = element('dl', 'detail-facts');
  [['担当', work.role], ['使用技術', work.tools], ['制作人数', work.teamSize], ['制作期間', work.period]].forEach(([label, value]) => {
    if (!value) return;
    const row = element('div');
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
        disclosure.append(element('summary', '', '関連するコードを見る'));
        note.snippets.forEach(snippet => {
          disclosure.append(element('p', 'source-caption', snippet.source));
          const pre = element('pre', 'source-code');
          pre.tabIndex = 0;
          pre.setAttribute('aria-label', snippet.source + 'のコード抜粋');
          pre.append(element('code', 'language-' + (snippet.language || 'cpp'), snippet.code));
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
    back.href = 'index.html#works';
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
