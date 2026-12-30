import type { SandboxCheck, SandboxLanguage } from '../types/app';

export interface SandboxCheckResult {
  id: string;
  label: string;
  passed: boolean;
  error?: string;
}

export interface SandboxRunResult {
  logs: string[];
  error: string | null;
  checks: SandboxCheckResult[];
}

function escapeScriptClose(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script');
}

export function buildPreviewSrcDoc(
  code: string,
  language: SandboxLanguage,
  runId: string,
  checks: SandboxCheck[] = []
): string {
  const checksJson = JSON.stringify(
    checks.map((c) => ({ id: c.id, label: c.label, testScript: c.testScript }))
  );

  const safeCode = escapeScriptClose(code);

  const consoleBridge = `
    <script>
      (function () {
        var RUN_ID = ${JSON.stringify(runId)};
        var CHECKS = ${checksJson};
        var logs = [];
        var runtimeError = null;
        function fmt(arg) {
          if (typeof arg === 'string') return arg;
          try { return JSON.stringify(arg); } catch (e) { return String(arg); }
        }
        var origLog = console.log;
        var origWarn = console.warn;
        var origErr = console.error;
        console.log = function () {
          logs.push(Array.prototype.slice.call(arguments).map(fmt).join(' '));
          if (origLog) origLog.apply(console, arguments);
        };
        console.warn = function () {
          logs.push('[warn] ' + Array.prototype.slice.call(arguments).map(fmt).join(' '));
          if (origWarn) origWarn.apply(console, arguments);
        };
        console.error = function () {
          logs.push('[error] ' + Array.prototype.slice.call(arguments).map(fmt).join(' '));
          if (origErr) origErr.apply(console, arguments);
        };
        window.onerror = function (msg) {
          runtimeError = String(msg);
          return false;
        };
        window.__sfSendResults = function (extraCode) {
          var results = [];
          for (var i = 0; i < CHECKS.length; i++) {
            var c = CHECKS[i];
            try {
              var fn = new Function('document', 'window', 'logs', 'code', 'return Boolean((function(){ ' + c.testScript + ' })());');
              var ok = fn(document, window, logs, extraCode || '');
              results.push({ id: c.id, label: c.label, passed: !!ok });
            } catch (err) {
              results.push({ id: c.id, label: c.label, passed: false, error: String(err && err.message ? err.message : err) });
            }
          }
          parent.postMessage({
            source: 'seniorforge-sandbox',
            runId: RUN_ID,
            logs: logs,
            error: runtimeError,
            checks: results
          }, '*');
        };
      })();
    <\/script>
  `;

  if (language === 'html') {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #1f2937; background: #ffffff; margin: 16px; line-height: 1.5; }
    img { max-width: 100%; }
  </style>
  ${consoleBridge}
</head>
<body>
${safeCode}
<script>
  setTimeout(function () {
    window.__sfSendResults(${JSON.stringify(code)});
  }, 40);
<\/script>
</body>
</html>`;
  }

  if (language === 'css') {
    // Allow full HTML or pure CSS. If user writes pure CSS (no "<"), apply it to a sample card markup.
    const looksLikeHtml = /<[a-z][\s\S]*>/i.test(code);
    const bodyMarkup = looksLikeHtml
      ? safeCode
      : `<style>${safeCode}</style>
        <div class="card">
          <h2 class="title">Forge Preview Card</h2>
          <p class="subtitle">Edit the CSS to style this card, headings, buttons, and spacing.</p>
          <div class="box-row">
            <div class="box">Box 1</div>
            <div class="box">Box 2</div>
          </div>
          <button class="btn" type="button">Primary Action</button>
        </div>`;

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 16px; }
  </style>
  ${consoleBridge}
</head>
<body>
${bodyMarkup}
<script>
  setTimeout(function () {
    window.__sfSendResults(${JSON.stringify(code)});
  }, 40);
<\/script>
</body>
</html>`;
  }

  // JavaScript language
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: ui-monospace, SFMono-Regular, monospace; background: #0f0d0b; color: #f4efe8; margin: 14px; font-size: 13px; line-height: 1.55; white-space: pre-wrap; }
    .err { color: #f87171; }
    .muted { color: #8c8277; }
  </style>
  ${consoleBridge}
</head>
<body>
<div id="sf-out" class="muted">Running in isolated sandbox…</div>
<script>
  try {
    ${safeCode}
  } catch (e) {
    window.onerror(e && e.message ? e.message : String(e));
  }
  setTimeout(function () {
    window.__sfSendResults(${JSON.stringify(code)});
  }, 30);
<\/script>
</body>
</html>`;
}
