import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

for (const pagePath of ['dist/index.html', 'dist/en/index.html']) {
  test(`${pagePath} uses only static project reaction examples`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const pills = [...html.matchAll(/<span\b[^>]*class="reaction-pill"[^>]*>([\s\S]*?)<\/span>/gu)];

    assert.equal(pills.length, 22);
    for (const [, body] of pills) {
      assert.match(body.trim(), /^\p{Extended_Pictographic}$/u, 'Decorative reactions show an emoji without a count');
    }
    assert.doesNotMatch(html, /data-reaction-/u);
    assert.doesNotMatch(html, /reaction-action|reaction-launcher/u);
    assert.doesNotMatch(html, /workers\.dev|PUBLIC_REACTIONS_API_URL/u);
  });

  test(`${pagePath} shows work projects without the removed shortcut index`, async () => {
    const html = await readFile(pagePath, 'utf8');
    assert.doesNotMatch(html, /id="project-index"/u);
    assert.doesNotMatch(html, /project-samsung-dedup/u);
    const projectMessages = findTags(html, 'div').filter((tag) =>
      tag.attributes.class?.split(/\s+/u).includes('work-project'),
    );
    assert.equal(projectMessages.length, 8);
    const ids = findTags(html, 'div').map((tag) => tag.attributes.id);
    for (const { attributes: { id } } of projectMessages) {
      assert.equal(ids.filter((destination) => id === destination).length, 1, `Invalid project destination: ${id}`);
    }
    const intro = html.match(/<div\b[^>]*class="channel-intro-links"[^>]*>([\s\S]*?)<\/div>/u);
    assert.ok(intro, 'Expected introduction links');
    assert.doesNotMatch(intro[1], /href="#(?:work-projects|community-activities)"/u, 'Internal introduction shortcuts should be removed');
  });

  test(`${pagePath} links the backup server project to official pages`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const groups = [...html.matchAll(/<div\b[^>]*class="project-links"[^>]*>([\s\S]*?)<\/div>/gu)];
    assert.equal(groups.length, 1);
    const links = findTags(groups[0][1], 'a');
    assert.equal(links.length, 2);
    for (const { attributes } of links) {
      assert.match(attributes.href, /^https:\/\/(?:news|www)\.samsung\.com\//u);
      assert.equal(attributes.target, '_blank');
      assert.ok(attributes.rel?.split(/\s+/u).includes('noopener'));
    }
  });

  test(`${pagePath} shows linked community activities in the main page`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/u)?.[1];
    assert.ok(main, 'Expected main page content');
    const list = main.match(/<ul\b[^>]*class="community-list"[^>]*>([\s\S]*?)<\/ul>/u)?.[1];
    assert.ok(list, 'Expected community activities in main content');
    const links = findTags(list, 'a');
    assert.deepEqual(links.map(({ attributes }) => attributes.href), [
      'https://sipe.team/', 'https://github.com/sipe-team/side', 'https://github.com/sipe-team/5-2_link_trip',
      'https://www.ssafy.com/', 'https://github.com/ssafy-attendance/Server',
      'https://github.com/GDGoC-CAU', 'https://github.com/KYBee/Moa',
      'https://pirogramming.com/', 'https://github.com/DOWITH-Developer/DOWITH', 'https://github.com/KYBee/DeploymentSessionPiro20',
      'https://umc.makeus.in/', 'https://github.com/No-Je/Money-Heist',
      'https://www.sopt.org/',
    ]);
    for (const { attributes } of links) {
      assert.equal(attributes.target, '_blank');
      assert.ok(attributes.rel?.split(/\s+/u).includes('noopener'));
    }
    assert.equal(findTags(list, 'li').length, 6, 'Expected one card per community');
    assert.equal(findTags(list, 'h2').length, 6, 'Each card needs a community heading');
    const icons = findTags(list, 'img');
    assert.equal(icons.length, 6);
    for (const { attributes } of icons) {
      assert.ok(attributes.src.startsWith('/communities/'), 'Community icons must be served locally');
      assert.equal(attributes.alt, '', 'Named community icons are decorative');
      await readFile(`dist${attributes.src}`);
    }
    assert.equal(findTags(list, 'p').filter(({ attributes }) => attributes.class === 'community-description').length, 6, 'Each community needs an activity description');
    assert.match(main, /id="community-activities"/u);
    assert.doesNotMatch(html, /\[object Object\]/u);
  });
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseQuotedAttributes(tag) {
  const attributes = {};
  const attributePattern =
    /([A-Za-z_:][A-Za-z0-9:._-]*)\s*=\s*(["'])([\s\S]*?)\2/g;

  for (const match of tag.matchAll(attributePattern)) {
    attributes[match[1].toLowerCase()] = match[3];
  }

  return attributes;
}

function findTags(html, tagName) {
  const escapedTagName = escapeRegExp(tagName);
  const tagPattern = new RegExp(
    `<${escapedTagName}(?=[\\s/>])(?:[^>"']|"[^"]*"|'[^']*')*>`,
    'gi',
  );

  return [...html.matchAll(tagPattern)].map((match) => ({
    attributes: parseQuotedAttributes(match[0]),
    end: match.index + match[0].length,
    source: match[0],
  }));
}

function findXmlConstructEnd(source, start, terminator, label) {
  const end = source.indexOf(terminator, start);
  assert.notEqual(end, -1, `Expected a closed XML ${label}`);
  return end + terminator.length;
}

function readXmlTag(source, start) {
  let quote;

  for (let index = start + 1; index < source.length; index += 1) {
    const character = source[index];

    if (quote) {
      if (character === quote) quote = undefined;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
    } else if (character === '<') {
      assert.fail(`Malformed XML tag at offset ${start}`);
    } else if (character === '>') {
      return {
        end: index + 1,
        source: source.slice(start, index + 1),
      };
    }
  }

  assert.fail(`Unclosed XML tag at offset ${start}`);
}

function assertValidXmlEntities(value, label) {
  assert.doesNotMatch(
    value,
    /&(?!(?:amp|lt|gt|apos|quot);|#\d+;|#x[0-9A-Fa-f]+;)/,
    `Malformed XML entity in ${label}`,
  );
}

function parseXmlAttributes(tag) {
  const attributes = [];
  const names = new Set();
  const attributePattern =
    /([A-Za-z_:][A-Za-z0-9:._-]*)\s*=\s*(["'])([\s\S]*?)\2/g;

  for (const match of tag.matchAll(attributePattern)) {
    const name = match[1];
    assert.equal(
      names.has(name),
      false,
      `Expected no duplicate XML attribute ${name}`,
    );
    names.add(name);
    assertValidXmlEntities(match[3], `attribute ${name}`);
    attributes.push({ name, value: match[3] });
  }

  return attributes;
}

function getXmlAttribute(element, name) {
  return element.attributes.find((attribute) => attribute.name === name)?.value;
}

function parseXmlStartElements(source) {
  const elements = [];
  const openElements = [];
  let cursor = 0;
  let hasRoot = false;

  while (cursor < source.length) {
    const tagStart = source.indexOf('<', cursor);
    const textEnd = tagStart === -1 ? source.length : tagStart;
    const characterData = source.slice(cursor, textEnd);
    if (openElements.length === 0) {
      assert.equal(
        characterData.trim(),
        '',
        'Expected no text outside the XML root',
      );
    } else {
      assertValidXmlEntities(characterData, 'character data');
    }
    if (tagStart === -1) break;

    if (source.startsWith('<!--', tagStart)) {
      cursor = findXmlConstructEnd(source, tagStart + 4, '-->', 'comment');
      continue;
    }
    if (source.startsWith('<![CDATA[', tagStart)) {
      assert.ok(openElements.length > 0, 'Expected CDATA inside the XML root');
      cursor = findXmlConstructEnd(source, tagStart + 9, ']]>', 'CDATA');
      continue;
    }
    if (source.startsWith('<?', tagStart)) {
      cursor = findXmlConstructEnd(
        source,
        tagStart + 2,
        '?>',
        'processing instruction',
      );
      continue;
    }
    assert.ok(
      !source.startsWith('<!', tagStart),
      'Expected no unsupported XML declaration',
    );

    const tag = readXmlTag(source, tagStart);
    if (tag.source.startsWith('</')) {
      const closingMatch =
        /^<\/([A-Za-z_][A-Za-z0-9:._-]*)\s*>$/.exec(tag.source);
      assert.ok(closingMatch, 'Expected a valid XML closing element');
      const openingName = openElements.pop();
      assert.notEqual(
        openingName,
        undefined,
        `Unexpected XML closing element </${closingMatch[1]}>`,
      );
      assert.equal(
        closingMatch[1],
        openingName,
        `Mismatched XML closing element </${closingMatch[1]}> for <${openingName}>`,
      );
    } else {
      if (openElements.length === 0) {
        assert.equal(hasRoot, false, 'Expected exactly one XML root element');
        hasRoot = true;
      }

      const openingMatch =
        /^<([A-Za-z_][A-Za-z0-9:._-]*)(?=[\s/>])(?:\s+[A-Za-z_:][A-Za-z0-9:._-]*\s*=\s*(?:"[^"<]*"|'[^'<]*'))*\s*(\/?)>$/.exec(
          tag.source,
        );
      assert.ok(openingMatch, 'Expected a valid XML start element');
      const qualifiedName = openingMatch[1];
      const element = {
        attributes: parseXmlAttributes(tag.source),
        name: qualifiedName.toLowerCase().split(':').at(-1),
        qualifiedName,
      };
      elements.push(element);
      if (!openingMatch[2]) openElements.push(qualifiedName);
    }
    cursor = tag.end;
  }

  assert.equal(hasRoot, true, 'Expected an XML root element');
  assert.equal(
    openElements.length,
    0,
    `Unclosed XML element <${openElements.at(-1)}>`,
  );
  return elements;
}

function assertInternalSvgReferences(elements) {
  for (const element of elements) {
    for (const { name, value } of element.attributes) {
      if (name.split(':').at(-1).toLowerCase() === 'href') {
        assert.match(
          value.trim(),
          /^#[^\s]+$/,
          `Expected ${name} to reference only content inside the SVG`,
        );
      }
    }
  }
}

function sanitizeMetadataMarkup(html) {
  return html.replace(
    /<!--[\s\S]*?-->|(<(script|style)(?=[\s/>])(?:[^>"']|"[^"]*"|'[^']*')*>)[\s\S]*?<\/\2\s*>/gi,
    (_match, openingTag) => openingTag ?? '',
  );
}

function extractMetadataHead(html) {
  const sanitizedHtml = sanitizeMetadataMarkup(html);
  const headTags = findTags(sanitizedHtml, 'head');
  const openingHead = headTags[0];

  assert.ok(openingHead, 'Expected document to contain a <head> tag');

  const closingHeadPattern = /<\/head\s*>/gi;
  closingHeadPattern.lastIndex = openingHead.end;
  const closingHead = closingHeadPattern.exec(sanitizedHtml);

  assert.ok(closingHead, 'Expected document to contain a closing </head> tag');
  return sanitizedHtml.slice(openingHead.end, closingHead.index);
}

function readElementText(html, openingTag, tagName) {
  const closingTagPattern = new RegExp(
    `</${escapeRegExp(tagName)}\\s*>`,
    'gi',
  );
  closingTagPattern.lastIndex = openingTag.end;
  const closingTag = closingTagPattern.exec(html);

  assert.ok(closingTag, `Expected ${openingTag.source} to have a closing tag`);
  return html.slice(openingTag.end, closingTag.index).trim();
}

function hasRel(tag, expectedRel) {
  return (tag.attributes.rel ?? '')
    .toLowerCase()
    .split(/\s+/)
    .includes(expectedRel);
}

function hasMetaName(tag, expectedName) {
  return tag.attributes.name?.toLowerCase() === expectedName.toLowerCase();
}

function hasJsonLdMimeType(tag) {
  const mimeType = (tag.attributes.type ?? '')
    .split(';', 1)[0]
    .trim()
    .toLowerCase();
  return mimeType === 'application/ld+json';
}

function hasForbiddenRobotsDirective(tag) {
  if (!hasMetaName(tag, 'robots')) return false;

  const directives = (tag.attributes.content ?? '')
    .toLowerCase()
    .split(/[\s,]+/);
  return directives.some(
    (directive) => directive === 'noindex' || directive === 'none',
  );
}

function assertSingleTag(tags, predicate, label) {
  const matches = tags.filter(predicate);
  assert.equal(matches.length, 1, `Expected exactly one ${label}`);
  return matches[0];
}

function assertExactMetaSet(
  metaTags,
  keyAttribute,
  prefix,
  expectedEntries,
  label,
  pagePath,
) {
  const location = pagePath ? ` in ${pagePath}` : '';
  const matchingTags = metaTags.filter((tag) =>
    (tag.attributes[keyAttribute] ?? '').startsWith(prefix),
  );

  assert.equal(
    matchingTags.length,
    Object.keys(expectedEntries).length,
    `Expected the exact ${label} metadata set${location}`,
  );

  for (const [key, expectedContent] of Object.entries(expectedEntries)) {
    const tag = assertSingleTag(
      matchingTags,
      (candidate) => candidate.attributes[keyAttribute] === key,
      `${label} tag for ${key}${location}`,
    );
    assert.equal(
      tag.attributes.content,
      expectedContent,
      `Expected ${label} ${key} content${location}`,
    );
  }
}

const metadataCases = [
  {
    path: 'dist/index.html',
    title: '김영빈 | Backend Engineer',
    description:
      '백엔드를 개발하고, 운영 로그로 문제를 찾아 서비스와 업무 흐름을 개선하는 엔지니어',
    canonical: 'https://kybee.github.io/',
    locale: 'ko_KR',
    alternateLocale: 'en_US',
  },
  {
    path: 'dist/en/index.html',
    title: 'Youngbeen Kim | Backend Engineer',
    description:
      'A backend engineer who uses operational logs to improve services and everyday workflows',
    canonical: 'https://kybee.github.io/en/',
    locale: 'en_US',
    alternateLocale: 'ko_KR',
  },
];

const alternateLanguages = {
  ko: 'https://kybee.github.io/',
  en: 'https://kybee.github.io/en/',
  'x-default': 'https://kybee.github.io/',
};

const fontLinkCases = ['dist/index.html', 'dist/en/index.html'];
const jsDelivrOrigin = 'https://cdn.jsdelivr.net';
const pretendardVariableStylesheet =
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
const oldPretendardStylesheet =
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css';

test('standard meta names are matched case-insensitively', () => {
  for (const expectedName of ['description', 'keywords', 'robots']) {
    const capitalizedName =
      expectedName[0].toUpperCase() + expectedName.slice(1);
    const metaTags = findTags(
      `<meta name="${expectedName}"><meta name="${capitalizedName}">`,
      'meta',
    );

    assert.equal(
      metaTags.filter((tag) => hasMetaName(tag, expectedName)).length,
      2,
    );
  }
});

test('JSON-LD MIME type matching ignores parameters', () => {
  const scriptTags = findTags(
    [
      '<script type="application/ld+json"></script>',
      '<script type="application/ld+json;profile=https://schema.org"></script>',
      '<script type=" Application/LD+JSON ; charset=utf-8 "></script>',
    ].join(''),
    'script',
  );

  assert.equal(scriptTags.filter(hasJsonLdMimeType).length, 3);
});

test('metadata scanning ignores markup outside the sanitized head', () => {
  const html = [
    '<!-- <head><meta name="description" content="comment"><script type="application/ld+json;profile=comment"></script></head> -->',
    '<html><head>',
    '<meta name="description" content="real-head">',
    '<script>const fake = \'<meta name="description" content="script">\'; const fakeJsonLd = \'<script type="application/ld+json;profile=script">\'; const close = \'</head>\';</script>',
    '<style>.fake::before { content: \'<meta name="description" content="style">\'; }</style>',
    '<script type="application/ld+json;profile=https://schema.org">{}</script>',
    '</head><body>',
    '<meta name="description" content="body">',
    '<script type="application/ld+json;profile=body">{}</script>',
    '</body></html>',
  ].join('');
  const metadataHead = extractMetadataHead(html);
  const sanitizedMarkup = sanitizeMetadataMarkup(html);
  const metaTags = findTags(metadataHead, 'meta');
  const headScriptTags = findTags(metadataHead, 'script');
  const documentScriptTags = findTags(sanitizedMarkup, 'script');

  assert.deepEqual(
    metaTags.map((tag) => tag.attributes.content),
    ['real-head'],
  );
  assert.equal(headScriptTags.filter(hasJsonLdMimeType).length, 1);
  assert.equal(documentScriptTags.filter(hasJsonLdMimeType).length, 2);
});

test('robots directives reject noindex semantics by token', () => {
  const cases = [
    ['noindex', true],
    ['INDEX, NOINDEX, FOLLOW', true],
    ['none', true],
    ['NoNe, follow', true],
    ['index,follow', false],
    ['noindexing,follow', false],
  ];

  for (const [content, expected] of cases) {
    const [robotsTag] = findTags(
      `<meta name="RoBoTs" content="${content}">`,
      'meta',
    );

    assert.equal(
      hasForbiddenRobotsDirective(robotsTag),
      expected,
      `Unexpected robots semantics for ${content}`,
    );
  }

  const [descriptionTag] = findTags(
    '<meta name="description" content="noindex">',
    'meta',
  );
  assert.equal(hasForbiddenRobotsDirective(descriptionTag), false);
});

for (const page of ['dist/index.html', 'dist/en/index.html']) {
  test(`${page} renders hierarchical jobs without separators`, async () => {
    const html = await readFile(page, 'utf8');
    assert.match(html, /class="job-header"/);
    assert.match(html, /class="job-company"/);
    assert.match(html, /class="job-role"/);
    assert.match(html, /class="job-meta"/);
    assert.doesNotMatch(html, /class="job-hr"/);
  });
}

test('dist CSS spaces adjacent job groups with the compact token', async () => {
  const cssFiles = (await readdir('dist/_astro'))
    .filter((fileName) => fileName.endsWith('.css'))
    .sort();

  assert.ok(cssFiles.length > 0, 'Expected CSS files in dist/_astro');
  const combinedCss = (
    await Promise.all(
      cssFiles.map((fileName) =>
        readFile(`dist/_astro/${fileName}`, 'utf8'),
      ),
    )
  ).join('\n');

  assert.match(
    combinedCss,
    /(?:^|})\.job-group(\[data-astro-cid-[a-z0-9]+\])\s*\+\s*\.job-group\1\s*\{[^}]*margin-top\s*:\s*var\(--space-6\)/,
    'Expected adjacent job groups to use the 32px spacing token',
  );
});

for (const page of fontLinkCases) {
  test(`${page} defines the Pretendard Variable font-link contract`, async () => {
    const html = await readFile(page, 'utf8');
    const metadataHead = extractMetadataHead(html);
    const linkTags = findTags(metadataHead, 'link');
    const stylesheetLinks = linkTags.filter((tag) =>
      hasRel(tag, 'stylesheet'),
    );

    assert.equal(
      linkTags.filter(
        (tag) => tag.attributes.href === oldPretendardStylesheet,
      ).length,
      0,
      `Expected no old Pretendard link in ${page}`,
    );
    assertSingleTag(
      stylesheetLinks,
      (tag) => tag.attributes.href === pretendardVariableStylesheet,
      `Pretendard Variable stylesheet link in ${page}`,
    );
    assertSingleTag(
      linkTags,
      (tag) =>
        tag.attributes.href === jsDelivrOrigin && hasRel(tag, 'preconnect'),
      `jsDelivr preconnect link in ${page}`,
    );
  });
}

test('dist CSS defines the Pretendard Variable font-sans contract', async () => {
  const cssFiles = (await readdir('dist/_astro'))
    .filter((fileName) => fileName.endsWith('.css'))
    .sort();

  assert.ok(cssFiles.length > 0, 'Expected CSS files in dist/_astro');
  const combinedCss = (
    await Promise.all(
      cssFiles.map((fileName) =>
        readFile(`dist/_astro/${fileName}`, 'utf8'),
      ),
    )
  ).join('\n');

  assert.match(
    combinedCss,
    /--font-sans\s*:\s*(?:(["'])Pretendard Variable\1|Pretendard Variable)\s*,\s*-apple-system\s*,\s*BlinkMacSystemFont\s*,\s*system-ui\s*,\s*sans-serif\s*(?=;|})/,
    'Expected --font-sans to use the exact Pretendard Variable system stack',
  );
  assert.doesNotMatch(
    combinedCss,
    /--font-sans\s*:\s*(?:(["'])Pretendard\1|Pretendard)\s*,/,
    'Expected --font-sans not to use standalone Pretendard first',
  );
});

for (const page of metadataCases) {
  test(`${page.path} defines the portfolio metadata contract`, async () => {
    const html = await readFile(page.path, 'utf8');
    const sanitizedMarkup = sanitizeMetadataMarkup(html);
    const metadataHead = extractMetadataHead(html);
    const documentMetaTags = findTags(sanitizedMarkup, 'meta');
    const documentScriptTags = findTags(sanitizedMarkup, 'script');
    const linkTags = findTags(metadataHead, 'link');
    const metaTags = findTags(metadataHead, 'meta');
    const titleTags = findTags(metadataHead, 'title');

    const titleTag = assertSingleTag(
      titleTags,
      () => true,
      `title tag in ${page.path}`,
    );
    assert.equal(readElementText(metadataHead, titleTag, 'title'), page.title);

    const descriptionTag = assertSingleTag(
      metaTags,
      (tag) => hasMetaName(tag, 'description'),
      `description tag in ${page.path}`,
    );
    assert.equal(descriptionTag.attributes.content, page.description);

    const canonicalTag = assertSingleTag(
      linkTags,
      (tag) => hasRel(tag, 'canonical'),
      `canonical link in ${page.path}`,
    );
    assert.equal(canonicalTag.attributes.href, page.canonical);

    const languageLinks = linkTags.filter(
      (tag) => hasRel(tag, 'alternate') && tag.attributes.hreflang,
    );
    assert.equal(
      languageLinks.length,
      Object.keys(alternateLanguages).length,
      `Expected the exact alternate-language link set in ${page.path}`,
    );

    for (const [hreflang, href] of Object.entries(alternateLanguages)) {
      const languageLink = assertSingleTag(
        languageLinks,
        (tag) => tag.attributes.hreflang === hreflang,
        `${hreflang} alternate link in ${page.path}`,
      );
      assert.equal(languageLink.attributes.href, href);
    }

    const image = 'https://kybee.github.io/og/portfolio.png';
    assertExactMetaSet(
      metaTags,
      'property',
      'og:',
      {
        'og:type': 'website',
        'og:title': page.title,
        'og:description': page.description,
        'og:url': page.canonical,
        'og:locale': page.locale,
        'og:locale:alternate': page.alternateLocale,
        'og:site_name': 'Youngbeen Kim',
        'og:image': image,
      },
      'Open Graph',
      page.path,
    );
    assertExactMetaSet(
      metaTags,
      'name',
      'twitter:',
      {
        'twitter:card': 'summary_large_image',
        'twitter:title': page.title,
        'twitter:description': page.description,
        'twitter:image': image,
      },
      'Twitter',
      page.path,
    );

    const faviconTag = assertSingleTag(
      linkTags,
      (tag) => hasRel(tag, 'icon'),
      `favicon link in ${page.path}`,
    );
    assert.equal(faviconTag.attributes.type, 'image/svg+xml');
    assert.equal(faviconTag.attributes.href, '/favicon.svg');

    assert.equal(
      documentScriptTags.filter(hasJsonLdMimeType).length,
      0,
      `Expected no JSON-LD in ${page.path}`,
    );
    assert.equal(
      documentMetaTags.filter((tag) => hasMetaName(tag, 'keywords')).length,
      0,
      `Expected no meta keywords in ${page.path}`,
    );
    assert.equal(
      documentMetaTags.filter(hasForbiddenRobotsDirective).length,
      0,
      `Expected no noindex robots directive in ${page.path}`,
    );
  });
}

function assertSvgHelperRegressions() {
  assert.throws(
    () => parseXmlStartElements('<svg><path></svg>'),
    /Mismatched XML closing element/,
  );
  assert.throws(
    () => parseXmlStartElements('<svg><path></path>'),
    /Unclosed XML element/,
  );
  const elements = parseXmlStartElements(
    [
      '<svg>',
      '<!-- <path d="comment" /> -->',
      '<![CDATA[<path d="cdata" />]]>',
      '<?icon <path d="processing-instruction" />?>',
      '</svg>',
    ].join(''),
  );

  assert.deepEqual(
    elements.map((element) => element.name),
    ['svg'],
  );
  const externallyReferencedElements = parseXmlStartElements(
    [
      '<svg xmlns:r="http://www.w3.org/1999/xlink">',
      '<path r:href="https://example.com/icon.svg#mark" />',
      '</svg>',
    ].join(''),
  );

  assert.throws(
    () => assertInternalSvgReferences(externallyReferencedElements),
    /Expected r:href to reference only content inside the SVG/,
  );
  assert.throws(
    () => parseXmlStartElements('<svg><path />&</svg>'),
    /Malformed XML entity/,
  );
  assert.throws(
    () => parseXmlStartElements('<svg aria-label="A & B"><path /></svg>'),
    /Malformed XML entity/,
  );
  const caseVariantHrefElements = parseXmlStartElements(
    [
      '<svg>',
      '<use href="https://example.com/icon.svg#mark" HREF="#local" />',
      '</svg>',
    ].join(''),
  );

  assert.throws(
    () => assertInternalSvgReferences(caseVariantHrefElements),
    /Expected href to reference only content inside the SVG/,
  );
}

test('dist/favicon.svg is a safe, square, path-based SVG favicon', async () => {
  assertSvgHelperRegressions();
  const source = await readFile('dist/favicon.svg', 'utf8');
  const elements = parseXmlStartElements(source);
  const root = elements[0];

  assert.ok(root, 'Expected favicon source to contain an SVG element');
  assert.equal(root.name, 'svg', 'Expected favicon source root to be <svg>');
  assert.ok(
    elements.some((element) => element.name === 'path'),
    'Expected favicon SVG to contain at least one <path>',
  );

  const numberPattern =
    /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const viewBox = getXmlAttribute(root, 'viewBox');

  assert.notEqual(viewBox, undefined, 'Expected SVG to define a viewBox');
  const viewBoxValues = viewBox.trim().split(/[\s,]+/);
  assert.equal(viewBoxValues.length, 4, 'Expected four viewBox numbers');
  assert.ok(
    viewBoxValues.every((value) => numberPattern.test(value)),
    'Expected viewBox values to be numeric',
  );

  const [, , viewBoxWidth, viewBoxHeight] = viewBoxValues.map(Number);
  assert.ok(viewBoxWidth > 0, 'Expected a positive viewBox size');
  assert.equal(
    viewBoxWidth,
    viewBoxHeight,
    'Expected a square SVG viewBox',
  );

  const width = getXmlAttribute(root, 'width');
  const height = getXmlAttribute(root, 'height');
  assert.equal(
    width === undefined,
    height === undefined,
    'Expected SVG width and height to either both be present or both be omitted',
  );
  if (width !== undefined) {
    assert.match(width, numberPattern, 'Expected SVG width to be numeric');
    assert.match(height, numberPattern, 'Expected SVG height to be numeric');
    assert.equal(Number(width), Number(height), 'Expected a square SVG size');
    assert.ok(Number(width) >= 48, 'Expected SVG size to be at least 48');
  }

  const forbiddenElements = new Set([
    'animation',
    'discard',
    'image',
    'mpath',
    'script',
    'set',
    'text',
  ]);
  for (const element of elements) {
    assert.ok(
      !forbiddenElements.has(element.name) &&
        !element.name.startsWith('animate'),
      `Expected no <${element.name}> element in favicon SVG`,
    );

    for (const { name } of element.attributes) {
      assert.doesNotMatch(
        name,
        /^on[a-z]/i,
        `Expected no inline event handler attribute ${name}`,
      );
    }
  }
  assertInternalSvgReferences(elements);
});

const pngSignature = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

function makePngChunk(type, data = Buffer.alloc(0)) {
  const chunk = Buffer.alloc(data.length + 12);
  chunk.writeUInt32BE(data.length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  return chunk;
}

function makePngFixture({ colorType = 2, colorChunks = [] } = {}) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8;
  ihdr[9] = colorType;

  return Buffer.concat([
    pngSignature,
    makePngChunk('IHDR', ihdr),
    ...colorChunks,
    makePngChunk('IEND'),
  ]);
}

function readPngChunks(png) {
  assert.deepEqual(
    png.subarray(0, pngSignature.length),
    pngSignature,
    'Expected the PNG file signature',
  );

  const chunks = [];
  let offset = pngSignature.length;

  while (offset < png.length) {
    assert.ok(
      offset + 8 <= png.length,
      'Expected a complete PNG chunk header',
    );
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const chunkEnd = dataStart + length + 4;

    assert.match(type, /^[A-Za-z]{4}$/, 'Expected a valid PNG chunk type');
    assert.ok(
      chunkEnd <= png.length,
      `Expected a complete PNG chunk for ${type}`,
    );
    chunks.push({
      data: png.subarray(dataStart, dataStart + length),
      length,
      type,
    });
    offset = chunkEnd;

    if (type === 'IEND') {
      assert.equal(length, 0, 'Expected an empty IEND payload');
      assert.equal(offset, png.length, 'Expected IEND to be the final chunk');
      return chunks;
    }
  }

  assert.fail('Expected a PNG IEND chunk');
}

function hasSrgbIccProfile(chunk) {
  if (chunk.type !== 'iCCP') return false;

  const nameEnd = chunk.data.indexOf(0);
  return (
    nameEnd > 0 &&
    nameEnd <= 79 &&
    chunk.data.length > nameEnd + 2 &&
    chunk.data[nameEnd + 1] === 0 &&
    /srgb/i.test(chunk.data.toString('latin1', 0, nameEnd))
  );
}

function assertPngColorContract(png) {
  const chunks = readPngChunks(png);
  const ihdr = chunks[0];

  assert.equal(ihdr?.type, 'IHDR', 'Expected IHDR to be the first PNG chunk');
  assert.equal(ihdr.length, 13, 'Expected a 13-byte IHDR payload');
  assert.equal(ihdr.data[8], 8, 'Expected an 8-bit PNG');
  assert.equal(ihdr.data[9], 2, 'Expected PNG color type 2 without alpha');
  assert.equal(ihdr.data[10], 0, 'Expected standard PNG compression');
  assert.equal(ihdr.data[11], 0, 'Expected standard PNG filtering');
  assert.equal(ihdr.data[12], 0, 'Expected a non-interlaced PNG');
  assert.equal(
    chunks.some((chunk) => chunk.type === 'tRNS'),
    false,
    'Expected PNG without a tRNS transparency chunk',
  );

  const hasSrgbChunk = chunks.some(
    (chunk) =>
      chunk.type === 'sRGB' &&
      chunk.data.length === 1 &&
      chunk.data[0] <= 3,
  );
  const hasGamma = chunks.some(
    (chunk) =>
      chunk.type === 'gAMA' &&
      chunk.data.length === 4 &&
      chunk.data.readUInt32BE(0) === 45455,
  );
  const srgbChromaticities = [
    31270, 32900, 64000, 33000, 30000, 60000, 15000, 6000,
  ];
  const hasChromaticities = chunks.some(
    (chunk) =>
      chunk.type === 'cHRM' &&
      chunk.data.length === 32 &&
      srgbChromaticities.every(
        (value, index) => chunk.data.readUInt32BE(index * 4) === value,
      ),
  );

  assert.ok(
    hasSrgbChunk ||
      chunks.some(hasSrgbIccProfile) ||
      (hasGamma && hasChromaticities),
    'Expected PNG to declare sRGB encoding',
  );
  return ihdr.data;
}

test('PNG color helper rejects RGBA data', () => {
  const rgbaPng = makePngFixture({
    colorType: 6,
    colorChunks: [makePngChunk('sRGB', Buffer.from([0]))],
  });

  assert.throws(
    () => assertPngColorContract(rgbaPng),
    /Expected PNG color type 2/,
  );
});

test('PNG color helper rejects RGB transparency chunks', () => {
  const transparentRgbPng = makePngFixture({
    colorChunks: [
      makePngChunk('sRGB', Buffer.from([0])),
      makePngChunk('tRNS', Buffer.alloc(6)),
    ],
  });

  assert.throws(
    () => assertPngColorContract(transparentRgbPng),
    /Expected PNG without a tRNS transparency chunk/,
  );
});

test('PNG color helper rejects untagged RGB data', () => {
  assert.throws(
    () => assertPngColorContract(makePngFixture()),
    /Expected PNG to declare sRGB encoding/,
  );
});

test('PNG color helper accepts explicit sRGB declarations', () => {
  const srgbChunkPng = makePngFixture({
    colorChunks: [makePngChunk('sRGB', Buffer.from([0]))],
  });
  const iccpData = Buffer.concat([
    Buffer.from('sRGB IEC61966-2.1\0', 'latin1'),
    Buffer.from([0, 1]),
  ]);
  const iccpPng = makePngFixture({
    colorChunks: [makePngChunk('iCCP', iccpData)],
  });

  assert.doesNotThrow(() => assertPngColorContract(srgbChunkPng));
  assert.doesNotThrow(() => assertPngColorContract(iccpPng));
});

test('PNG chunk helper rejects truncated chunks', () => {
  const truncatedPng = makePngFixture({
    colorChunks: [makePngChunk('sRGB', Buffer.from([0]))],
  }).subarray(0, -1);

  assert.throws(
    () => assertPngColorContract(truncatedPng),
    /Expected a complete PNG chunk/,
  );
});

test('dist/og/portfolio.png is a 1200x630 PNG', async () => {
  const png = await readFile('dist/og/portfolio.png');
  const ihdr = assertPngColorContract(png);

  assert.equal(ihdr.readUInt32BE(0), 1200, 'Expected a 1200px PNG width');
  assert.equal(ihdr.readUInt32BE(4), 630, 'Expected a 630px PNG height');
});

test('dist does not contain root crawler-control artifacts', async () => {
  const rootEntries = await readdir('dist', { withFileTypes: true });
  const rootFiles = rootEntries
    .filter((entry) => entry.isFile() || entry.isSymbolicLink())
    .map((entry) => entry.name);

  assert.equal(
    rootFiles.includes('robots.txt'),
    false,
    'Expected no root robots.txt file',
  );
  assert.deepEqual(
    rootFiles.filter((name) => name.toLowerCase().startsWith('sitemap')),
    [],
    'Expected no root sitemap files',
  );
});

for (const pagePath of ['dist/index.html', 'dist/en/index.html']) {
  test(`${pagePath} shows an existing icon on every tech tag`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const tags = [...html.matchAll(/<span\b[^>]*class="tag-pill[^"]*"[^>]*>([\s\S]*?)<\/span>/gu)];
    assert.ok(tags.length > 0, 'Expected tech tags');
    for (const [, body] of tags) {
      const src = body.match(/<img\b[^>]*src="([^"]+)"/u)?.[1];
      assert.ok(src, `Missing icon: ${body.trim()}`);
      await access(`dist${src}`);
    }
  });
}

for (const pagePath of ['dist/index.html', 'dist/en/index.html']) {
  test(`${pagePath} shows headline results and flow steps right under work project titles`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const section = html.match(/<section\b[^>]*id="work-projects"[^>]*>([\s\S]*?)<\/section>/u)?.[1];
    assert.ok(section, 'Expected the work projects channel');

    const cards = section.split(/(?=<div\b[^>]*class="message work-project")/u).slice(1);
    assert.ok(cards.length > 0, 'Expected work project cards');
    let highlighted = 0;
    let withFlow = 0;
    for (const card of cards) {
      const highlights = card.match(/class="metric-highlight"/gu) ?? [];
      const flows = [...card.matchAll(/<ol\b[^>]*class="flow-strip"[^>]*>([\s\S]*?)<\/ol>/gu)];
      assert.ok(highlights.length <= 1, 'A card shows at most one headline result');
      assert.ok(flows.length <= 1, 'A card shows at most one flow line');
      if (highlights.length === 1) {
        highlighted += 1;
        assert.match(card, /<\/h2>\s*<p\b[^>]*class="metric-highlight"/u, 'The headline result follows the title');
        assert.match(card, /class="metric-value"/u);
        assert.doesNotMatch(card, /class="quote-block"/u, 'A headline result is not repeated as a quote');
      }
      for (const [, body] of flows) {
        withFlow += 1;
        const steps = findTags(body, 'li').length;
        assert.ok(steps >= 2 && steps <= 6, `Expected 2 to 6 flow steps, got ${steps}`);
        assert.ok(card.indexOf('class="flow-strip"') < card.indexOf('class="reactions"'), 'The flow line sits above the reactions');
      }
    }
    assert.ok(highlighted > 0, 'Expected at least one headline result');
    assert.ok(withFlow > 0, 'Expected at least one flow line');
  });

  test(`${pagePath} introduces with a paragraph followed by two results`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const intro = html.match(/<p\b[^>]*class="channel-intro-text"[^>]*>([\s\S]*?)<\/p>\s*<ul\b[^>]*class="channel-intro-bullets"[^>]*>([\s\S]*?)<\/ul>/u);
    assert.ok(intro, 'Expected an introduction paragraph right before the result bullets');
    assert.ok(intro[1].trim().length > 0, 'Expected introduction text');
    assert.equal(findTags(intro[2], 'li').length, 2, 'Expected two result bullets');
    assert.doesNotMatch(intro[0], /Best Reviewer/u, 'Certifications stay in the education channel');
  });

  test(`${pagePath} carries the email address as text for printing`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const links = html.match(/<div\b[^>]*class="channel-intro-links"[^>]*>([\s\S]*?)<\/div>/u);
    assert.ok(links, 'Expected introduction links');
    const mail = findTags(links[1], 'a').find(({ attributes }) => attributes.href?.startsWith('mailto:'));
    assert.ok(mail, 'Expected an email link');
    const address = links[1].match(/<span\b[^>]*class="email-address"[^>]*>([^<]*)<\/span>/u)?.[1];
    assert.equal(address, mail.attributes.href.slice('mailto:'.length));
  });

  test(`${pagePath} offers one print button beside the introduction links`, async () => {
    const html = await readFile(pagePath, 'utf8');
    const intro = html.match(/<div\b[^>]*class="channel-intro-links"[^>]*>([\s\S]*?)<\/div>/u);
    assert.ok(intro, 'Expected introduction links');
    const buttons = findTags(intro[1], 'button');
    assert.equal(buttons.length, 1, 'Expected exactly one button among the introduction links');
    assert.equal(buttons[0].attributes.type, 'button');
    assert.match(buttons[0].source, /\sdata-print(?=[\s=>])/u);
    assert.equal((html.match(/\sdata-print(?=[\s=>])/gu) ?? []).length, 1, 'Expected a single print trigger');
  });
}

test('dist CSS hides navigation chrome when printing', async () => {
  const cssFiles = (await readdir('dist/_astro'))
    .filter((fileName) => fileName.endsWith('.css'))
    .sort();
  const combinedCss = (
    await Promise.all(
      cssFiles.map((fileName) => readFile(`dist/_astro/${fileName}`, 'utf8')),
    )
  ).join('\n');
  const printBlocks = [...combinedCss.matchAll(/@media\s+print\s*\{/gu)];
  assert.ok(printBlocks.length > 0, 'Expected print styles');
  const printCss = combinedCss.slice(printBlocks[0].index);
  for (const selector of ['.sidebar', '.topbar', '.drawer', '.profile-panel', '.print-button', '.email-label']) {
    assert.ok(printCss.includes(selector), `Expected ${selector} in the print rules`);
  }
  assert.match(printCss, /display\s*:\s*none\s*!important/u);
  assert.match(printCss, /\.email-address[^{},]*\{\s*display\s*:\s*inline/u, 'Expected the email address to be printed');
});
