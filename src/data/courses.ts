import type { CourseModule } from '../types/app';

export const COURSE_MODULES: CourseModule[] = [
  {
    id: 'html',
    level: 3,
    order: 1,
    title: 'HTML',
    moduleLabel: 'Module 1: Page structure & how the web works',
    durationLabel: '35 min',
    summary:
      'Learn how browsers request and render web pages, then write clean document skeletons with headings, paragraphs, links, and attributes.',
    upcomingModules: [
      'Text, lists, links and media',
      'Tables and forms',
      'Semantic HTML, accessibility, SEO',
    ],
    finalProjectName: 'Multi-page personal website',
    lesson: {
      overview: [
        'When you type a website address, your browser sends an HTTP request to a server. The server replies with files—starting with an HTML document that defines the meaning and structure of every piece of content on the page.',
        'HTML (HyperText Markup Language) is not a programming language with loops; it is a structured tree of elements wrapped in opening and closing tags like `<h1>...</h1>`. The browser parses that tree into the DOM (Document Object Model) and draws it on screen.',
      ],
      keyPoints: [
        {
          title: '<!DOCTYPE html>',
          detail: 'Tells the browser to render the page in modern standards mode.',
        },
        {
          title: '<head> vs <body>',
          detail: '`<head>` carries metadata (title, charset, styles). `<body>` carries everything visible to the user.',
        },
        {
          title: 'Heading hierarchy',
          detail: 'Use one `<h1>` per page for the main topic, followed by `<h2>` and `<h3>` in logical order.',
        },
        {
          title: 'Attributes add meaning',
          detail: 'Attributes live inside the opening tag, like `<html lang="en">` or `<a href="https://example.com">`.',
        },
      ],
      realLifeExample: {
        title: 'Like a newspaper layout blueprint',
        story:
          'Before printing colors or photos, an editor marks what is the main headline, subheadline, paragraph, and link. HTML plays that exact structural role for a web page—CSS handles paint and layout later.',
        code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Daily Dev Journal</title>
  </head>
  <body>
    <header>
      <h1>ITGuide Notes</h1>
    </header>
    <main>
      <p>One focused lesson every single day compounds into mastery.</p>
      <a href="#roadmap">View Roadmap</a>
    </main>
  </body>
</html>`,
      },
      steps: [
        { title: 'Declare document type', detail: 'Start with `<!doctype html>` so browsers never fall back to quirks mode.' },
        { title: 'Add root and language', detail: 'Wrap everything in `<html lang="en">` to help screen readers and search engines.' },
        { title: 'Fill the <head>', detail: 'Add `<meta charset="UTF-8" />` and a clear `<title>` shown in the browser tab.' },
        { title: 'Structure the <body>', detail: 'Organize visible content inside `<h1>`, `<h2>`, `<p>`, and `<a href="...">` elements.' },
      ],
      playgroundStarter: `<h1>Welcome to ITGuide</h1>
<p>Every strong web app begins with clear, meaningful HTML.</p>
<h2>Today's Plan</h2>
<ul>
  <li>Understand how HTTP loads HTML</li>
  <li>Practice headings and paragraphs</li>
  <li>Add a working anchor link</li>
</ul>
<a href="#done">Jump to summary</a>`,
      playgroundLanguage: 'html',
      cheatSheet: [
        { syntax: '<h1>Title</h1>', meaning: 'Top-level page heading (one per page)' },
        { syntax: '<p>Text</p>', meaning: 'Paragraph of prose' },
        { syntax: '<a href="url">Link</a>', meaning: 'Clickable hyperlink' },
        { syntax: '<ul><li>Item</li></ul>', meaning: 'Unordered bulleted list' },
        { syntax: '<img src="..." alt="..." />', meaning: 'Image with required text description' },
      ],
      commonMistakes: [
        {
          mistake: 'Skipping heading levels (jumping from `<h1>` straight to `<h4>`)',
          fix: 'Follow order (`<h1>` → `<h2>` → `<h3>`) and change visual size with CSS instead.',
        },
        {
          mistake: 'Putting visible headings inside `<head>`',
          fix: 'Keep `<head>` strictly for metadata like `<title>` and `<meta>`; render visible text inside `<body>`.',
        },
        {
          mistake: 'Forgetting to close tags or leaving out `alt` on `<img>`',
          fix: 'Close paired tags properly and always give informative images a clear `alt` attribute.',
        },
      ],
      interviewQuestions: [
        {
          question: 'What happens between typing a URL and seeing the page?',
          answer:
            'DNS resolves the domain to an IP, a TCP/TLS connection opens, the browser sends an HTTP GET request, receives HTML, parses the DOM & CSSOM, runs JS, computes layout, and paints pixels.',
        },
        {
          question: 'Why does `<!doctype html>` matter?',
          answer:
            'It instructs the browser to use modern standards mode rather than legacy quirks mode, preventing inconsistent box model and layout behavior.',
        },
      ],
    },
    predictOutput: {
      id: 'html-m1-predict',
      prompt: 'Look at this HTML snippet. What displays on the actual page body?',
      code: `<head>
  <title>Portfolio Home</title>
</head>
<body>
  <h1>Hello Builder</h1>
  <!-- <p>Secret draft</p> -->
  <p>Ready to learn.</p>
</body>`,
      options: [
        'Portfolio Home, Hello Builder, Secret draft, Ready to learn.',
        'Hello Builder and Ready to learn.',
        'Only Portfolio Home',
        'Hello Builder, Secret draft, Ready to learn.',
      ],
      correctIndex: 1,
      explanation:
        '`<title>` appears in the browser tab, and HTML comments `<!-- ... -->` are ignored when rendering.',
      points: 30,
    },
    fixTheBug: {
      id: 'html-m1-bug',
      prompt:
        'Fix the broken HTML snippet: add a real `<h1>` main heading, close the `<p>` tag properly, and add a working `href` to the link.',
      buggyCode: `<h3>My Developer Profile</h3>
<p>I am learning HTML structure and clean markup.
<a>Visit my notes</a>`,
      hint: 'Change `<h3>` to `<h1>`, add `</p>` at the end of the paragraph, and give `<a>` an `href="https://example.com"` attribute.',
      language: 'html',
      checks: [
        {
          id: 'has-h1',
          label: 'Contains an <h1> main heading',
          testScript: 'return document.querySelectorAll("h1").length >= 1;',
        },
        {
          id: 'has-p',
          label: 'Paragraph text renders inside <p>',
          testScript: 'const p = document.querySelector("p"); return !!p && p.textContent.trim().length > 10;',
        },
        {
          id: 'has-href',
          label: 'Link has a non-empty href attribute',
          testScript: 'const a = document.querySelector("a"); return !!a && !!a.getAttribute("href") && a.getAttribute("href").trim().length > 0;',
        },
      ],
      solutionCode: `<h1>My Developer Profile</h1>
<p>I am learning HTML structure and clean markup.</p>
<a href="https://example.com">Visit my notes</a>`,
      points: 40,
    },
    practiceTasks: [
      {
        id: 'html-t1',
        difficulty: 'easy',
        title: 'Profile Header Block',
        description: 'Write an `<h1>` with your name and a `<p>` introducing your developer goal.',
        starterCode: `<!-- Add your h1 and p below -->\n`,
        checks: [
          { id: 't1-h1', label: 'Has non-empty <h1>', testScript: 'const h = document.querySelector("h1"); return !!h && h.textContent.trim().length > 0;' },
          { id: 't1-p', label: 'Has non-empty <p>', testScript: 'const p = document.querySelector("p"); return !!p && p.textContent.trim().length > 0;' },
        ],
        points: 25,
      },
      {
        id: 'html-t2',
        difficulty: 'medium',
        title: 'Three Learning Goals List',
        description: 'Add an `<h2>` titled "Goals" and an unordered list `<ul>` containing at least 3 `<li>` items.',
        starterCode: `<h2>Goals</h2>\n<ul>\n  <li>Write semantic HTML</li>\n</ul>`,
        checks: [
          { id: 't2-h2', label: 'Has <h2> heading', testScript: 'return document.querySelectorAll("h2").length >= 1;' },
          { id: 't2-li', label: 'Has at least 3 <li> items inside <ul>', testScript: 'return document.querySelectorAll("ul li").length >= 3;' },
        ],
        points: 35,
      },
      {
        id: 'html-t3',
        difficulty: 'hard',
        title: 'Accessible Article Card',
        description: 'Wrap an `<h2>`, a `<p>`, and an `<a href="...">` inside an `<article>` element, plus a `<header>` above it.',
        starterCode: `<header>\n  <h1>Dev Log</h1>\n</header>\n<article>\n  <!-- Add h2, p, and link -->\n</article>`,
        checks: [
          { id: 't3-header', label: 'Has <header> element', testScript: 'return !!document.querySelector("header");' },
          { id: 't3-article', label: '<article> contains h2, p, and link with href', testScript: 'const a = document.querySelector("article"); return !!a && !!a.querySelector("h2") && !!a.querySelector("p") && !!a.querySelector("a[href]");' },
        ],
        points: 50,
      },
    ],
    quiz: {
      passingScore: 80,
      points: 60,
      questions: [
        {
          id: 'hq1',
          concept: 'Document structure',
          question: 'Which declaration must appear at the very top of a modern HTML file?',
          options: ['<html5>', '<!doctype html>', '<head start>', '<meta type="html">'],
          correctIndex: 1,
          explanation: '`<!doctype html>` enables standards mode in all browsers.',
        },
        {
          id: 'hq2',
          concept: 'Head vs Body',
          question: 'Where does the page `<title>` shown in browser tabs belong?',
          options: ['Inside <body>', 'Inside <footer>', 'Inside <head>', 'Inside <h1>'],
          correctIndex: 2,
          explanation: '`<title>` is document metadata and belongs inside `<head>`.',
        },
        {
          id: 'hq3',
          concept: 'Heading hierarchy',
          question: 'How many `<h1>` headings should a standard page normally contain?',
          options: ['One main <h1>', 'At least ten', 'Zero', 'One per sentence'],
          correctIndex: 0,
          explanation: 'One clear `<h1>` communicates the primary topic of the page.',
        },
        {
          id: 'hq4',
          concept: 'Links & attributes',
          question: 'Which attribute sets the destination URL of an `<a>` link?',
          options: ['src', 'href', 'alt', 'rel'],
          correctIndex: 1,
          explanation: '`href` (hypertext reference) defines where the link navigates.',
        },
        {
          id: 'hq5',
          concept: 'How the web works',
          question: 'Which protocol do browsers commonly use to fetch HTML from a web server?',
          options: ['HTTP / HTTPS', 'BMP', 'ZIP', 'CSS'],
          correctIndex: 0,
          explanation: 'Browsers fetch web documents over HTTP or encrypted HTTPS.',
        },
      ],
    },
    exam: {
      id: 'html-m1-exam',
      title: 'HTML Module 1 Timed Exam',
      durationMinutes: 8,
      passingScore: 70,
      instructions:
        'Build a clean semantic starter page containing a `<header>` with `<h1>`, a `<main>` section with an `<h2>`, two `<p>` paragraphs, a `<ul>` with 3 items, and a `<footer>` containing an `<a href="...">` link.',
      language: 'html',
      starterCode: `<!-- Build your complete page skeleton here -->\n<header>\n  <h1></h1>\n</header>\n<main>\n  \n</main>\n<footer>\n  \n</footer>`,
      checks: [
        {
          id: 'he1',
          label: '<header> contains a non-empty <h1>',
          concept: 'Document structure',
          testScript: 'const h = document.querySelector("header h1"); return !!h && h.textContent.trim().length > 0;',
        },
        {
          id: 'he2',
          label: '<main> contains an <h2> subheading',
          concept: 'Heading hierarchy',
          testScript: 'const h = document.querySelector("main h2"); return !!h && h.textContent.trim().length > 0;',
        },
        {
          id: 'he3',
          label: 'At least 2 <p> paragraphs inside <main>',
          concept: 'Text structure',
          testScript: 'return document.querySelectorAll("main p").length >= 2;',
        },
        {
          id: 'he4',
          label: 'Unordered list <ul> with at least 3 <li> items',
          concept: 'Lists',
          testScript: 'return document.querySelectorAll("ul li").length >= 3;',
        },
        {
          id: 'he5',
          label: '<footer> contains a link with non-empty href',
          concept: 'Links & attributes',
          testScript: 'const a = document.querySelector("footer a[href]"); return !!a && a.getAttribute("href").trim().length > 0;',
        },
      ],
      points: 100,
    },
    miniProject: {
      id: 'html-m1-mini',
      title: 'Personal Learning Charter Page',
      description: 'Create a single-page HTML charter stating why you are becoming a senior developer and your daily study rules.',
      requirements: [
        'One `<header>` with an `<h1>` title',
        'A `<main>` section with your motivation in a `<p>`',
        'A `<ul>` list with at least 3 daily rules',
        'A `<footer>` with a link to your learning goal',
      ],
      starterCode: `<header>\n  <h1>My ITGuide Charter</h1>\n</header>\n<main>\n  <p>I practice software engineering daily to build real, reliable systems.</p>\n  <h2>Daily Rules</h2>\n  <ul>\n    <li>Study at least 30 minutes</li>\n  </ul>\n</main>\n<footer>\n  <a href="#goal">Daily commitment</a>\n</footer>`,
      language: 'html',
      checks: [
        { id: 'hm1', label: 'Has <header> with <h1>', testScript: 'return !!document.querySelector("header h1");' },
        { id: 'hm2', label: 'Has <main> with <p>', testScript: 'return !!document.querySelector("main p");' },
        { id: 'hm3', label: 'Has at least 3 daily rules in <ul>', testScript: 'return document.querySelectorAll("ul li").length >= 3;' },
        { id: 'hm4', label: 'Has <footer> with link', testScript: 'return !!document.querySelector("footer a[href]");' },
      ],
      points: 80,
    },
  },
  {
    id: 'css',
    level: 3,
    order: 2,
    title: 'CSS',
    moduleLabel: 'Module 1: Selectors, colors, fonts & box model',
    durationLabel: '40 min',
    summary:
      'Control how elements look and breathe: target them accurately with selectors, pick readable colors and typography, and master the CSS box model.',
    upcomingModules: [
      'Position, Flexbox, Grid',
      'Responsive design',
      'Variables, dark mode, animation',
      'Organizing CSS and Tailwind',
    ],
    finalProjectName: 'Responsive business landing page',
    lesson: {
      overview: [
        'CSS (Cascading Style Sheets) turns raw HTML structure into polished visual interfaces. Rules pair a **selector** (which elements to style) with **declarations** (`property: value;`).',
        'Every element on a web page is a rectangular box made of four layers from inside out: **Content**, **Padding**, **Border**, and **Margin**. Adding `box-sizing: border-box;` makes sizing predictable because padding and border stay inside the declared width.',
      ],
      keyPoints: [
        {
          title: 'Selector specificity',
          detail: 'Element (`p`) < Class (`.card`) < ID (`#hero`). Prefer reusable classes for styling.',
        },
        {
          title: 'Readable color contrast',
          detail: 'Pair dark text on light surfaces or light text on dark surfaces for at least 4.5:1 contrast.',
        },
        {
          title: 'Typography basics',
          detail: 'Combine `font-family`, `font-size`, `font-weight`, and generous `line-height` (1.5–1.6) for body text.',
        },
        {
          title: 'box-sizing: border-box',
          detail: 'Always apply `border-box` so adding padding never unexpectedly widens a card or input.',
        },
      ],
      realLifeExample: {
        title: 'Like framing a photograph',
        story:
          'The photo is the **content**, the white mat board around it is **padding**, the wooden frame is the **border**, and the wall space separating it from the next frame is **margin**.',
        code: `* {
  box-sizing: border-box;
}

.card {
  background: #181512;
  color: #f4efe8;
  padding: 20px;
  border: 1px solid #302821;
  margin-bottom: 16px;
  border-radius: 12px;
}`,
      },
      steps: [
        { title: 'Reset box sizing', detail: 'Start with `* { box-sizing: border-box; }` for predictable dimensions.' },
        { title: 'Target with classes', detail: 'Select `.card`, `.title`, and `.btn` instead of deeply nested element chains.' },
        { title: 'Set color & font', detail: 'Define legible `color`, `background`, `font-size`, and `line-height`.' },
        { title: 'Space with padding & margin', detail: 'Use `padding` for inner breathing room and `margin` for gaps outside.' },
      ],
      playgroundStarter: `* {
  box-sizing: border-box;
}

.card {
  background: #181512;
  color: #f4efe8;
  padding: 24px;
  border: 1px solid #3a2f26;
  border-radius: 14px;
}

.title {
  color: #fb923c;
  margin: 0 0 8px 0;
  font-size: 22px;
}

.subtitle {
  color: #d6ccc2;
  line-height: 1.6;
  margin: 0 0 16px 0;
}

.box-row {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.box {
  background: #25201b;
  padding: 12px 16px;
  border-radius: 8px;
}

.btn {
  background: #f97316;
  color: #0c0b0a;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  font-weight: 700;
}`,
      playgroundLanguage: 'css',
      cheatSheet: [
        { syntax: '.btn { ... }', meaning: 'Class selector (reusable)' },
        { syntax: '#hero { ... }', meaning: 'ID selector (unique, high specificity)' },
        { syntax: 'padding: 16px;', meaning: 'Inner space inside the border' },
        { syntax: 'margin: 16px;', meaning: 'Outer space outside the border' },
        { syntax: 'box-sizing: border-box;', meaning: 'Include padding & border in width/height' },
      ],
      commonMistakes: [
        {
          mistake: 'Confusing `margin` and `padding`',
          fix: 'Use `padding` to expand inside a background/border; use `margin` to push neighbors away.',
        },
        {
          mistake: 'Using IDs for every style rule',
          fix: 'Style with classes so rules stay reusable and specificity stays flat.',
        },
        {
          mistake: 'Low-contrast text colors (e.g., light gray on white)',
          fix: 'Check readability carefully—aim for crisp contrast on body text.',
        },
      ],
      interviewQuestions: [
        {
          question: 'Explain the CSS box model in order from inside to outside.',
          answer: 'Content → Padding → Border → Margin.',
        },
        {
          question: 'Why do developers commonly set `box-sizing: border-box` globally?',
          answer:
            'Because declared width and height then include padding and border, preventing layout overflow when spacing changes.',
        },
      ],
    },
    predictOutput: {
      id: 'css-m1-predict',
      prompt: 'An element has `width: 200px; padding: 20px; border: 5px solid black; box-sizing: border-box;`. What is its rendered total width (excluding margin)?',
      code: `.box {
  width: 200px;
  padding: 20px;
  border: 5px solid #000;
  box-sizing: border-box;
}`,
      options: ['250px', '225px', '200px', '240px'],
      correctIndex: 2,
      explanation:
        'With `box-sizing: border-box`, both padding (40px) and border (10px) fit inside the declared 200px total width.',
      points: 30,
    },
    fixTheBug: {
      id: 'css-m1-bug',
      prompt:
        'Fix this CSS rule so `.card` uses `border-box` sizing, has `24px` padding, a dark background, and readable orange/light text color.',
      buggyCode: `.card {
  box-sizing: content-box;
  padding: 0px;
  border: 1px solid #333;
  color: #f4efe8;
}`,
      hint: 'Change `box-sizing` to `border-box`, set `padding: 24px;`, and add a dark `background: #181512;`.',
      language: 'css',
      checks: [
        {
          id: 'cb1',
          label: '`.card` uses box-sizing: border-box',
          testScript: 'const el = document.querySelector(".card"); return !!el && getComputedStyle(el).boxSizing === "border-box";',
        },
        {
          id: 'cb2',
          label: '`.card` has padding of at least 16px',
          testScript: 'const el = document.querySelector(".card"); return !!el && parseFloat(getComputedStyle(el).paddingTop) >= 16;',
        },
        {
          id: 'cb3',
          label: '`.card` sets a background color',
          testScript: 'const el = document.querySelector(".card"); if (!el) return false; const bg = getComputedStyle(el).backgroundColor; return bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent";',
        },
      ],
      solutionCode: `.card {
  box-sizing: border-box;
  background: #181512;
  color: #f4efe8;
  padding: 24px;
  border: 1px solid #333;
  border-radius: 12px;
}`,
      points: 40,
    },
    practiceTasks: [
      {
        id: 'css-t1',
        difficulty: 'easy',
        title: 'Style the Card Title',
        description: 'Style `.title` with an orange hex color (`#f97316` or similar) and `font-size` of at least `24px`.',
        starterCode: `.title {\n  color: #0f172a;\n  font-size: 16px;\n}`,
        checks: [
          { id: 'ct1-size', label: '.title font-size >= 24px', testScript: 'const el = document.querySelector(".title"); return !!el && parseFloat(getComputedStyle(el).fontSize) >= 24;' },
          { id: 'ct1-col', label: '.title color changed from default dark slate', testScript: 'const el = document.querySelector(".title"); return !!el && getComputedStyle(el).color !== "rgb(15, 23, 42)";' },
        ],
        points: 25,
      },
      {
        id: 'css-t2',
        difficulty: 'medium',
        title: 'Button Box Model Polish',
        description: 'Give `.btn` at least `10px` top/bottom padding, `20px` left/right padding, and `border-radius >= 8px`.',
        starterCode: `.btn {\n  background: #f97316;\n  color: #0c0b0a;\n  border: none;\n}`,
        checks: [
          { id: 'ct2-pad', label: '.btn has vertical >= 10px & horizontal >= 20px padding', testScript: 'const el = document.querySelector(".btn"); if (!el) return false; const s = getComputedStyle(el); return parseFloat(s.paddingTop) >= 10 && parseFloat(s.paddingLeft) >= 20;' },
          { id: 'ct2-rad', label: '.btn border-radius >= 8px', testScript: 'const el = document.querySelector(".btn"); return !!el && parseFloat(getComputedStyle(el).borderTopLeftRadius) >= 8;' },
        ],
        points: 35,
      },
      {
        id: 'css-t3',
        difficulty: 'hard',
        title: 'Consistent Box Spacing',
        description: 'Make every `.box` use `box-sizing: border-box`, a visible border, `padding >= 12px`, and `margin-bottom >= 10px`.',
        starterCode: `.box {\n  background: #e2e8f0;\n}`,
        checks: [
          { id: 'ct3-bs', label: '.box uses border-box', testScript: 'const el = document.querySelector(".box"); return !!el && getComputedStyle(el).boxSizing === "border-box";' },
          { id: 'ct3-border', label: '.box has border width >= 1px', testScript: 'const el = document.querySelector(".box"); return !!el && parseFloat(getComputedStyle(el).borderTopWidth) >= 1;' },
          { id: 'ct3-space', label: '.box has padding >= 12px and marginBottom >= 10px', testScript: 'const el = document.querySelector(".box"); if (!el) return false; const s = getComputedStyle(el); return parseFloat(s.paddingTop) >= 12 && parseFloat(s.marginBottom) >= 10;' },
        ],
        points: 50,
      },
    ],
    quiz: {
      passingScore: 80,
      points: 60,
      questions: [
        {
          id: 'cq1',
          concept: 'Selectors',
          question: 'Which symbol targets a CSS class name?',
          options: ['#', '.', '@', '*'],
          correctIndex: 1,
          explanation: 'A dot `.` selects classes, while `#` selects an ID.',
        },
        {
          id: 'cq2',
          concept: 'Box model',
          question: 'Which property creates space *inside* an element’s border?',
          options: ['margin', 'padding', 'gap', 'outline'],
          correctIndex: 1,
          explanation: 'Padding sits between the content and the border.',
        },
        {
          id: 'cq3',
          concept: 'Specificity',
          question: 'Which selector has the highest specificity?',
          options: ['p', '.card', '#hero', '*'],
          correctIndex: 2,
          explanation: 'ID selectors (`#hero`) outweigh classes and element selectors.',
        },
        {
          id: 'cq4',
          concept: 'Box sizing',
          question: 'Why is `box-sizing: border-box` preferred in modern CSS?',
          options: [
            'It hides borders completely',
            'Padding and border are included inside the declared width',
            'It disables margins',
            'It turns text bold',
          ],
          correctIndex: 1,
          explanation: 'It keeps element sizing predictable when padding or borders change.',
        },
        {
          id: 'cq5',
          concept: 'Typography',
          question: 'Which CSS property controls vertical spacing between lines of text?',
          options: ['letter-spacing', 'line-height', 'font-style', 'text-align'],
          correctIndex: 1,
          explanation: '`line-height` sets vertical leading between lines.',
        },
      ],
    },
    exam: {
      id: 'css-m1-exam',
      title: 'CSS Module 1 Timed Exam',
      durationMinutes: 8,
      passingScore: 70,
      instructions:
        'Style the preview card: set `border-box` on `.card`, give `.card` padding >= 20px, a border >= 1px, and rounded corners >= 10px; make `.title` font-size >= 22px; and give `.btn` padding >= 10px 18px with a background color.',
      language: 'css',
      starterCode: `.card {\n  \n}\n\n.title {\n  \n}\n\n.btn {\n  \n}`,
      checks: [
        {
          id: 'ce1',
          label: '.card uses box-sizing: border-box',
          concept: 'Box sizing',
          testScript: 'const el = document.querySelector(".card"); return !!el && getComputedStyle(el).boxSizing === "border-box";',
        },
        {
          id: 'ce2',
          label: '.card has padding >= 20px',
          concept: 'Box model',
          testScript: 'const el = document.querySelector(".card"); return !!el && parseFloat(getComputedStyle(el).paddingTop) >= 20;',
        },
        {
          id: 'ce3',
          label: '.card has border >= 1px and border-radius >= 10px',
          concept: 'Box model',
          testScript: 'const el = document.querySelector(".card"); if (!el) return false; const s = getComputedStyle(el); return parseFloat(s.borderTopWidth) >= 1 && parseFloat(s.borderTopLeftRadius) >= 10;',
        },
        {
          id: 'ce4',
          label: '.title font-size >= 22px',
          concept: 'Typography',
          testScript: 'const el = document.querySelector(".title"); return !!el && parseFloat(getComputedStyle(el).fontSize) >= 22;',
        },
        {
          id: 'ce5',
          label: '.btn has background color and padding >= 10px 18px',
          concept: 'Selectors & colors',
          testScript: 'const el = document.querySelector(".btn"); if (!el) return false; const s = getComputedStyle(el); return s.backgroundColor !== "rgba(0, 0, 0, 0)" && parseFloat(s.paddingTop) >= 10 && parseFloat(s.paddingLeft) >= 18;',
        },
      ],
      points: 100,
    },
    miniProject: {
      id: 'css-m1-mini',
      title: 'Dark Forge Profile Card',
      description: 'Turn the default preview card into a crisp dark-forge profile card with orange accent button and spacious typography.',
      requirements: [
        'Dark background on `.card` with subtle border',
        'Light readable text on `.subtitle` with `line-height >= 1.5`',
        'Rounded `.btn` with strong padding and orange background',
      ],
      starterCode: `.card {\n  box-sizing: border-box;\n  background: #141210;\n  color: #f4efe8;\n  padding: 24px;\n  border: 1px solid #2d2620;\n  border-radius: 14px;\n}\n\n.title {\n  color: #fb923c;\n}\n\n.subtitle {\n  line-height: 1.6;\n}\n\n.btn {\n  background: #f97316;\n  color: #0c0b0a;\n  padding: 10px 20px;\n  border: none;\n  border-radius: 8px;\n}`,
      language: 'css',
      checks: [
        { id: 'cm1', label: '.card has padding >= 20px and border', testScript: 'const el = document.querySelector(".card"); if (!el) return false; const s = getComputedStyle(el); return parseFloat(s.paddingTop) >= 20 && parseFloat(s.borderTopWidth) >= 1;' },
        { id: 'cm2', label: '.subtitle has readable line-height', testScript: 'const el = document.querySelector(".subtitle"); if (!el) return false; const s = getComputedStyle(el); return parseFloat(s.lineHeight) / parseFloat(s.fontSize) >= 1.45;' },
        { id: 'cm3', label: '.btn has rounded corners and padding', testScript: 'const el = document.querySelector(".btn"); if (!el) return false; const s = getComputedStyle(el); return parseFloat(s.borderTopLeftRadius) >= 6 && parseFloat(s.paddingLeft) >= 16;' },
      ],
      points: 80,
    },
  },
  {
    id: 'js',
    level: 3,
    order: 3,
    title: 'JavaScript',
    moduleLabel: 'Module 1: Variables, conditions & loops',
    durationLabel: '45 min',
    summary:
      'Bring logic to life: store values safely with `const` and `let`, make decisions with `if`/`else`, and repeat work cleanly using `for` and `while` loops.',
    upcomingModules: [
      'Functions, arrays, objects',
      'DOM, events, forms, storage',
      'Modules and errors',
      'Async and APIs',
      'Closures, this, classes',
      'Debugging, testing, security, performance',
      'Node.js, Express, databases, login',
    ],
    finalProjectName: 'Full-stack online shop',
    lesson: {
      overview: [
        'JavaScript is the programming language that gives web pages logic and interactivity. You store data in **variables** (`const` by default, `let` when a value needs to be reassigned).',
        'Programs make choices with **conditions** (`if`, `else if`, `else`, using strict equality `===`) and automate repetition with **loops** (`for`, `while`).',
      ],
      keyPoints: [
        {
          title: 'Prefer const, use let when changing',
          detail: 'Avoid `var`. Default to `const` so readers immediately know which bindings never reassign.',
        },
        {
          title: 'Always use === instead of ==',
          detail: 'Strict equality checks both value and type, preventing sneaky bugs like `"5" == 5` evaluating to `true`.',
        },
        {
          title: 'for loops for known counts',
          detail: '`for (let i = 1; i <= 5; i++)` is ideal when you know how many steps to run.',
        },
        {
          title: 'Guard your loop exit condition',
          detail: 'In `while` loops, make sure the condition moves toward `false` so you never trigger an infinite loop.',
        },
      ],
      realLifeExample: {
        title: 'Like a coffee shop reward counter',
        story:
          'You hold your current `stamps` count (`let`). Each time you buy a coffee, the counter increments (`stamps++`). An `if` checks whether `stamps >= 5` to grant a free drink, and a loop can print a receipt line for each item.',
        code: `const targetStamps = 5;
let stamps = 3;

for (let i = 1; i <= 2; i++) {
  stamps += 1;
}

if (stamps >= targetStamps) {
  console.log("Free coffee unlocked!");
} else {
  console.log("Keep going:", targetStamps - stamps, "left");
}`,
      },
      steps: [
        { title: 'Declare variables cleanly', detail: 'Use `const` for fixed values and `let` for counters or changing state.' },
        { title: 'Check conditions with ===', detail: 'Compare exact values and types with `===` and `!==`.' },
        { title: 'Write a loop', detail: 'Repeat steps with `for (let i = 0; i < n; i++)` and inspect output via `console.log()`.' },
        { title: 'Handle edge cases', detail: 'Test zero, negative, or boundary values inside your conditions.' },
      ],
      playgroundStarter: `const name = "Builder";
let total = 0;

for (let day = 1; day <= 5; day++) {
  total += day * 10;
  console.log("Day", day, "->", total, "pts");
}

if (total >= 150) {
  console.log(name + " earned a streak bonus!");
} else {
  console.log("Almost there!");
}`,
      playgroundLanguage: 'js',
      cheatSheet: [
        { syntax: 'const x = 10;', meaning: 'Block-scoped constant binding' },
        { syntax: 'let count = 0;', meaning: 'Block-scoped reassignable variable' },
        { syntax: 'a === b', meaning: 'Strict equality (value + type)' },
        { syntax: 'if (cond) { ... } else { ... }', meaning: 'Conditional branching' },
        { syntax: 'for (let i = 0; i < 5; i++) {}', meaning: 'Counted loop running 5 times' },
      ],
      commonMistakes: [
        {
          mistake: 'Using assignment `=` inside an `if` instead of `===`',
          fix: '`=` assigns a value; `===` compares values safely.',
        },
        {
          mistake: 'Off-by-one errors (`< 5` vs `<= 5`)',
          fix: 'Trace the very first and very last value of `i` by hand before running.',
        },
        {
          mistake: 'Forgetting to update the counter inside a `while` loop',
          fix: 'Ensure the loop variable advances each iteration so the loop ends.',
        },
      ],
      interviewQuestions: [
        {
          question: 'What is the difference between `let`, `const`, and `var`?',
          answer:
            '`const` and `let` are block-scoped; `const` cannot be reassigned. `var` is function-scoped and hoisted, which easily causes subtle bugs.',
        },
        {
          question: 'Why should you use `===` instead of `==`?',
          answer:
            '`==` performs implicit type coercion (`0 == ""` is true), whereas `===` requires both type and value to match.',
        },
      ],
    },
    predictOutput: {
      id: 'js-m1-predict',
      prompt: 'What does this loop print at the end?',
      code: `let sum = 0;
for (let i = 1; i <= 4; i++) {
  if (i % 2 === 0) {
    sum += i;
  }
}
console.log(sum);`,
      options: ['10', '6', '4', '2'],
      correctIndex: 1,
      explanation: 'Only even numbers from 1 to 4 are added: `2 + 4 = 6`.',
      points: 30,
    },
    fixTheBug: {
      id: 'js-m1-bug',
      prompt:
        'Fix the condition bug so it prints `"PASS"` only when `score` is strictly greater than or equal to 80, and `"RETRY"` otherwise (currently `score` is 75, yet it wrongly prints PASS!).',
      buggyCode: `let score = 75;
if (score = 80) {
  console.log("PASS");
} else {
  console.log("RETRY");
}`,
      hint: 'Inside `if (...)`, `=` assigns 80 to `score` instead of comparing! Replace `=` with `>=`.',
      language: 'js',
      checks: [
        {
          id: 'jb1',
          label: 'Prints "RETRY" when score is 75',
          testScript: 'return logs.join(" ").includes("RETRY") && !logs.join(" ").includes("PASS");',
        },
        {
          id: 'jb2',
          label: 'Uses comparison operator (>=) instead of single =',
          testScript: 'return /if\\s*\\(\\s*score\\s*>=\\s*80\\s*\\)/.test(code);',
        },
      ],
      solutionCode: `let score = 75;
if (score >= 80) {
  console.log("PASS");
} else {
  console.log("RETRY");
}`,
      points: 40,
    },
    practiceTasks: [
      {
        id: 'js-t1',
        difficulty: 'easy',
        title: 'Count Up to Five',
        description: 'Use a `for` loop to log the numbers `1`, `2`, `3`, `4`, `5` to the console.',
        starterCode: `// Log 1 through 5 using a for loop\n`,
        checks: [
          { id: 'jt1', label: 'Logs numbers 1 through 5', testScript: 'return ["1","2","3","4","5"].every(n => logs.some(l => l.trim() === n));' },
        ],
        points: 25,
      },
      {
        id: 'js-t2',
        difficulty: 'medium',
        title: 'Even Sum Calculator',
        description: 'Sum all even numbers from `1` to `10` (inclusive) and log the final total (`30`).',
        starterCode: `let sum = 0;\n// Write your loop here\nconsole.log(sum);`,
        checks: [
          { id: 'jt2', label: 'Logs 30 as the sum of even numbers 1..10', testScript: 'return logs.some(l => l.includes("30"));' },
        ],
        points: 35,
      },
      {
        id: 'js-t3',
        difficulty: 'hard',
        title: 'Mini FizzBuzz (1 to 15)',
        description: 'Loop from 1 to 15: log `"FizzBuzz"` if divisible by 3 and 5, `"Fizz"` if by 3, `"Buzz"` if by 5, otherwise log the number.',
        starterCode: `for (let i = 1; i <= 15; i++) {\n  // Add conditions\n}`,
        checks: [
          { id: 'jt3-a', label: 'Logs FizzBuzz for 15', testScript: 'return logs.some(l => l.includes("FizzBuzz"));' },
          { id: 'jt3-b', label: 'Produces 15 log lines', testScript: 'return logs.length === 15;' },
          { id: 'jt3-c', label: 'Logs Fizz at position 3 and Buzz at position 5', testScript: 'return logs[2] === "Fizz" && logs[4] === "Buzz" && logs[14] === "FizzBuzz";' },
        ],
        points: 50,
      },
    ],
    quiz: {
      passingScore: 80,
      points: 60,
      questions: [
        {
          id: 'jq1',
          concept: 'Variables',
          question: 'Which keyword should you prefer by default for variables that will not be reassigned?',
          options: ['var', 'const', 'let', 'static'],
          correctIndex: 1,
          explanation: '`const` prevents accidental reassignment and communicates intent clearly.',
        },
        {
          id: 'jq2',
          concept: 'Conditions',
          question: 'What does `5 === "5"` evaluate to in JavaScript?',
          options: ['true', 'false', 'undefined', '5'],
          correctIndex: 1,
          explanation: 'Strict equality `===` returns `false` when types differ (number vs string).',
        },
        {
          id: 'jq3',
          concept: 'Loops',
          question: 'How many times does `for (let i = 0; i < 4; i++)` run?',
          options: ['3', '4', '5', '0'],
          correctIndex: 1,
          explanation: 'It runs for `i = 0, 1, 2, 3` — four iterations total.',
        },
        {
          id: 'jq4',
          concept: 'Modulo & logic',
          question: 'Which expression checks whether integer `n` is even?',
          options: ['n / 2 === 0', 'n % 2 === 0', 'n * 2 === 0', 'n === 2'],
          correctIndex: 1,
          explanation: 'Modulo `%` returns the remainder; even numbers leave remainder `0`.',
        },
        {
          id: 'jq5',
          concept: 'Loops',
          question: 'What happens if a `while` loop’s condition never becomes `false`?',
          options: [
            'JavaScript skips it automatically',
            'It causes an infinite loop',
            'It converts to a `const`',
            'It runs exactly twice',
          ],
          correctIndex: 1,
          explanation: 'An un-updated loop condition runs forever until stopped or timed out.',
        },
      ],
    },
    exam: {
      id: 'js-m1-exam',
      title: 'JavaScript Module 1 Timed Exam',
      durationMinutes: 10,
      passingScore: 70,
      instructions:
        'Write a script that loops through numbers `1` to `20`, counts how many are divisible by `3`, sums those divisible-by-`3` numbers, and logs:\n`count: 6`\n`sum: 63`\nAnd finally logs `"DONE"` if `sum > 50`.',
      language: 'js',
      starterCode: `let count = 0;\nlet sum = 0;\n\n// Loop from 1 to 20\n\nconsole.log("count:", count);\nconsole.log("sum:", sum);\n`,
      checks: [
        {
          id: 'je1',
          label: 'Uses a loop (`for` or `while`)',
          concept: 'Loops',
          testScript: 'return /\\b(for|while)\\s*\\(/.test(code);',
        },
        {
          id: 'je2',
          label: 'Logs correct count (6)',
          concept: 'Variables & counters',
          testScript: 'return logs.some(l => l.includes("count") && l.includes("6"));',
        },
        {
          id: 'je3',
          label: 'Logs correct sum (63)',
          concept: 'Arithmetic & modulo',
          testScript: 'return logs.some(l => l.includes("sum") && l.includes("63"));',
        },
        {
          id: 'je4',
          label: 'Logs "DONE" when sum > 50',
          concept: 'Conditions',
          testScript: 'return logs.some(l => l.includes("DONE"));',
        },
      ],
      points: 100,
    },
    miniProject: {
      id: 'js-m1-mini',
      title: 'Study Streak Simulator',
      description: 'Simulate 7 days of daily minutes, count how many days met the 30-minute goal, and print the total minutes and rank message.',
      requirements: [
        'Use a loop to inspect at least 7 daily values',
        'Count days where minutes >= 30',
        'Log total minutes and a final status message',
      ],
      starterCode: `const days = [20, 35, 40, 15, 50, 30, 45];\nlet total = 0;\nlet goalMet = 0;\n\nfor (let i = 0; i < days.length; i++) {\n  total += days[i];\n  if (days[i] >= 30) {\n    goalMet += 1;\n  }\n}\n\nconsole.log("total:", total);\nconsole.log("goalMet:", goalMet);\nconsole.log(goalMet >= 5 ? "Strong week!" : "Keep building!");`,
      language: 'js',
      checks: [
        { id: 'jm1', label: 'Logs total minutes (235)', testScript: 'return logs.some(l => l.includes("235"));' },
        { id: 'jm2', label: 'Logs goalMet count (5)', testScript: 'return logs.some(l => l.includes("goalMet") && l.includes("5"));' },
        { id: 'jm3', label: 'Prints a final motivational message', testScript: 'return logs.some(l => l.includes("Strong week") || l.includes("Keep building"));' },
      ],
      points: 80,
    },
  },
];
