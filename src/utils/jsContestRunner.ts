import type { ContestTestResult } from '../types/app';

export interface JsTestCaseSpec {
  label: string;
  input: string;
  expected: string;
  /** JS expression executed inside the isolated sandbox iframe after user code. Must return `{ actual, passed }`. */
  runnerScript: string;
}

export interface JsJudgeOutcome {
  verdict: 'accepted' | 'failed';
  statusLabel: 'Accepted' | 'Wrong Answer' | 'Runtime Error';
  summary: string;
  feedback: string;
  testResults: ContestTestResult[];
}

function escapeScriptClose(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script');
}

/**
 * Runs learner JavaScript code inside a strictly isolated sandboxed iframe
 * (allow-scripts ONLY, no allow-same-origin) with a timeout guard against infinite loops.
 */
export function runJavaScriptContestTests(
  code: string,
  testCases: JsTestCaseSpec[],
  timeoutMs = 2500
): Promise<JsJudgeOutcome> {
  return new Promise((resolve) => {
    if (code.trim().length < 10) {
      resolve({
        verdict: 'failed',
        statusLabel: 'Runtime Error',
        summary: 'Your submission is empty or too short.',
        feedback: 'Implement the required function before running tests.',
        testResults: testCases.map((tc) => ({
          label: tc.label,
          input: tc.input,
          expected: tc.expected,
          actual: '',
          passed: false,
          error: 'Empty solution.',
        })),
      });
      return;
    }

    const runId = `jsj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';

    let settled = false;
    const finish = (outcome: JsJudgeOutcome) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      iframe.remove();
      resolve(outcome);
    };

    const timer = window.setTimeout(() => {
      finish({
        verdict: 'failed',
        statusLabel: 'Runtime Error',
        summary: 'Execution timed out (possible infinite loop).',
        feedback: 'Check your loop conditions and recursion base cases.',
        testResults: testCases.map((tc) => ({
          label: tc.label,
          input: tc.input,
          expected: tc.expected,
          actual: 'Timed out',
          passed: false,
          error: 'Exceeded 2.5s execution limit.',
        })),
      });
    }, timeoutMs);

    const onMessage = (event: MessageEvent) => {
      const data = event.data as {
        source?: string;
        runId?: string;
        fatalError?: string | null;
        results?: ContestTestResult[];
      };
      if (!data || data.source !== 'seniorforge-js-judge' || data.runId !== runId) return;
      if (event.source !== iframe.contentWindow) return;

      const results = Array.isArray(data.results) ? data.results : [];
      const passedCount = results.filter((r) => r.passed).length;
      const allPassed = results.length === testCases.length && passedCount === testCases.length;

      if (data.fatalError) {
        finish({
          verdict: 'failed',
          statusLabel: 'Runtime Error',
          summary: `Runtime error: ${data.fatalError}`,
          feedback: 'Fix the syntax or runtime error shown below, then submit again.',
          testResults:
            results.length > 0
              ? results
              : testCases.map((tc) => ({
                  label: tc.label,
                  input: tc.input,
                  expected: tc.expected,
                  actual: '',
                  passed: false,
                  error: data.fatalError ?? 'Runtime error',
                })),
        });
        return;
      }

      finish({
        verdict: allPassed ? 'accepted' : 'failed',
        statusLabel: allPassed ? 'Accepted' : 'Wrong Answer',
        summary: allPassed
          ? `Accepted! Passed all ${results.length}/${results.length} test cases.`
          : `Failed: Passed ${passedCount}/${results.length} test cases.`,
        feedback: allPassed
          ? 'Clean solution — every test case matched the expected output.'
          : 'Compare your actual output with the expected output on the failed test case(s) above.',
        testResults: results,
      });
    };

    window.addEventListener('message', onMessage);

    const safeCode = escapeScriptClose(code);
    const specsJson = JSON.stringify(
      testCases.map((tc) => ({
        label: tc.label,
        input: tc.input,
        expected: tc.expected,
        runnerScript: tc.runnerScript,
      }))
    );

    iframe.srcdoc = `<!doctype html>
<html>
<head><meta charset="utf-8" /></head>
<body>
<script>
  (function () {
    var RUN_ID = ${JSON.stringify(runId)};
    var TESTS = ${specsJson};
    var fatalError = null;
    function fmt(v) {
      if (v === undefined) return 'undefined';
      if (typeof v === 'string') return v;
      try { return JSON.stringify(v); } catch (e) { return String(v); }
    }
    var userErr = null;
    try {
      ${safeCode}
    } catch (e) {
      userErr = e && e.message ? e.message : String(e);
    }
    if (userErr) {
      fatalError = userErr;
      parent.postMessage({
        source: 'seniorforge-js-judge',
        runId: RUN_ID,
        fatalError: fatalError,
        results: []
      }, '*');
      return;
    }
    var results = [];
    for (var i = 0; i < TESTS.length; i++) {
      var t = TESTS[i];
      try {
        var fn = new Function('return (function(){\\n' + t.runnerScript + '\\n})();');
        var out = fn();
        var actualStr = out && typeof out === 'object' && 'actual' in out ? fmt(out.actual) : fmt(out);
        var ok = Boolean(out && typeof out === 'object' ? out.passed : false);
        results.push({
          label: t.label,
          input: t.input,
          expected: t.expected,
          actual: actualStr,
          passed: ok
        });
      } catch (err) {
        results.push({
          label: t.label,
          input: t.input,
          expected: t.expected,
          actual: '',
          passed: false,
          error: err && err.message ? err.message : String(err)
        });
      }
    }
    parent.postMessage({
      source: 'seniorforge-js-judge',
      runId: RUN_ID,
      fatalError: fatalError,
      results: results
    }, '*');
  })();
<\/script>
</body>
</html>`;

    document.body.appendChild(iframe);
  });
}
