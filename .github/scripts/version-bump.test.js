const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const v = require('./version-bump.js');

const NOTE = '## Release Note\n\n- `fix` Tippfehler auf [Consent](consent.html#abschnitt) korrigiert\n';

test('nextVersion follows semantic versioning', () => {
  assert.equal(v.nextVersion('0.1.3', 'patch'), '0.1.4');
  assert.equal(v.nextVersion('0.1.3', 'minor'), '0.2.0');
  assert.equal(v.nextVersion('0.1.3', 'major'), '1.0.0');
  assert.equal(v.nextVersion('1.9.9', 'major'), '2.0.0');
  assert.throws(() => v.nextVersion('1.0', 'patch'));
});

test('highestLevel', () => {
  assert.equal(v.highestLevel(['patch', 'none', 'minor']), 'minor');
  assert.equal(v.highestLevel(['none']), null);
});

test('exactly one version label is required', () => {
  assert.equal(v.validateDecision({ labels: ['bug'], body: NOTE, files: [] }).errors.length, 1);
  assert.equal(v.validateDecision({ labels: ['version:patch', 'version:minor'], body: NOTE, files: [] }).errors.length, 1);
  assert.equal(v.validateDecision({ labels: ['version:huge'], body: NOTE, files: [] }).errors.length, 1);
  assert.deepEqual(v.validateDecision({ labels: ['version:patch'], body: NOTE, files: [] }).errors, []);
});

test('version:none is refused for changes readers can see', () => {
  const none = (files) => v.validateDecision({ labels: ['version:none'], body: '', files }).errors;
  assert.deepEqual(none(['.github/workflows/x.yml', 'README.md', 'custom-template']), []);
  assert.equal(none(['input/pagecontent/consent.md']).length, 1);
  assert.equal(none(['sushi-config.yaml']).length, 1);
});

test('release note parsing', () => {
  const parse = (b) => v.parseReleaseNote(b);
  assert.equal(parse('nichts').errors.length, 1);
  assert.equal(parse('## Release Note\n\n<!-- Hinweis -->\n\n## Weiter\n- `fix` zählt nicht').errors.length, 1);
  assert.equal(parse('## Release Note\n- `fix` ').errors.length, 1);
  assert.equal(parse('## Release Note\n- foo').errors.length, 1);
  assert.deepEqual(parse('## Release Note\r\n\r\n<!-- x -->\r\n- `add` A\r\n- `fix` B\r\n\r\n## Rest\r\n- `fix` C\r\n').bullets, ['- `add` A', '- `fix` B']);
  assert.deepEqual(parse('## Release Note\n- `add` A').errors, []);
});

test('release notes may not contain what readers cannot resolve', () => {
  for (const text of ['siehe #69', '(#69)', 'https://github.com/Gefyra/x', 'gemäß LG-01', 'zu M8', 'Fassung zu M2', 'zu MS3', 'zum Meilenstein']) {
    assert.equal(v.parseReleaseNote(`## Release Note\n- \`fix\` ${text}`).errors.length, 1, text);
  }
  assert.deepEqual(v.parseReleaseNote('## Release Note\n- `fix` Regel [Profile](artifacts.html) und Seite 3-5').errors, []);
});

test('setVersion touches only the top-level field', () => {
  const config = 'status: draft\r\nversion: 0.1.0\r\nfhirVersion: 4.0.1 # x\r\ndependencies:\r\n  a:\r\n    version: 1.5.4\r\n';
  assert.equal(v.setVersion(config, '0.2.0'), config.replace('version: 0.1.0', 'version: 0.2.0'));
  assert.equal(v.readVersion(config), '0.1.0');
});

test('insertReleaseNotes adds the entry above the newest one and keeps line endings', () => {
  const entry = { version: '0.1.1', date: '03.11.2026', level: 'patch', bullets: ['- `fix` A'] };
  assert.equal(
    v.insertReleaseNotes('intro\r\n\r\n### 0.1.0 (x)\r\n\r\n- alt\r\n', entry),
    'intro\r\n\r\n### 0.1.1 (03.11.2026)\r\n\r\nEinstufung: Patch\r\n\r\n- `fix` A\r\n\r\n### 0.1.0 (x)\r\n\r\n- alt\r\n',
  );
  assert.ok(v.insertReleaseNotes('intro\n', entry).startsWith('intro\n\n### 0.1.1'));
});

test('berlinDate uses the German calendar day', () => {
  assert.equal(v.berlinDate(new Date('2026-11-03T23:30:00Z')), '04.11.2026');
});

// bumpMain with real git against a local bare repository. GitHub is a stub that
// knows which commit belongs to which PR.
function setup() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'version-bump-'));
  const origin = path.join(root, 'origin.git');
  const dev = path.join(root, 'dev');
  const run = path.join(root, 'run');
  const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', origin]);
  execFileSync('git', ['clone', '-q', '-c', 'core.autocrlf=false', origin, dev], { stdio: 'ignore' });
  git(dev, 'checkout', '-q', '-B', 'main');
  git(dev, 'config', 'user.name', 'dev');
  git(dev, 'config', 'user.email', 'dev@example.org');
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(dev, file)), { recursive: true });
    fs.writeFileSync(path.join(dev, file), text);
  };
  const commit = (file, text, msg = 'change') => {
    write(file, text);
    git(dev, 'add', '-A');
    git(dev, 'commit', '-q', '-m', msg);
    git(dev, 'push', '-q', 'origin', 'HEAD:main');
    return git(dev, 'rev-parse', 'HEAD');
  };
  write('sushi-config.yaml', 'version: 0.1.0\ndependencies:\n  a:\n    version: 1.5.4\n');
  write('input/pagecontent/ReleaseNotes.md', 'Kopf\n\n### 0.1.0 – Fassung zu M2 (30.10.2026)\n\n- `add` alt\n');
  commit('input/pagecontent/consent.md', 'vor der Automatik', 'alter Stand');
  const startSha = commit('.github/scripts/version-bump.js', '// script', 'Automatik eingeführt');
  execFileSync('git', ['clone', '-q', '-c', 'core.autocrlf=false', origin, run], { stdio: 'ignore' });

  const prs = new Map(); // sha -> pr
  const comments = [];
  const failures = [];
  const github = {
    paginate: async (fn, args) => (await fn(args)).data,
    rest: {
      repos: { listPullRequestsAssociatedWithCommit: async ({ commit_sha }) => ({ data: prs.has(commit_sha) ? [prs.get(commit_sha)] : [] }) },
      pulls: { listFiles: async ({ pull_number }) => ({ data: [...prs.values()].find((p) => p.number === pull_number).files.map((filename) => ({ filename })) }) },
      issues: {
        listComments: async ({ issue_number }) => ({ data: comments.filter((c) => c.issue_number === issue_number) }),
        createComment: async ({ issue_number, body }) => comments.push({ id: comments.length + 1, issue_number, body }),
        updateComment: async ({ comment_id, body }) => { comments.find((c) => c.id === comment_id).body = body; },
        deleteComment: async ({ comment_id }) => { comments.splice(comments.findIndex((c) => c.id === comment_id), 1); },
      },
    },
  };
  const core = { info() {}, warning() {}, setFailed: (m) => failures.push(m) };
  const context = { repo: { owner: 'o', repo: 'r' }, serverUrl: 'https://example.org', runId: 1 };
  const addPr = (sha, number, label, body, files = ['input/pagecontent/consent.md']) => prs.set(sha, {
    number, merged_at: 'x', base: { ref: 'main' }, labels: label ? [{ name: label }] : [], body, files,
  });
  const bump = (env = {}) => v.bumpMain({ github, core, context, env, cwd: run, now: new Date('2026-11-03T12:00:00Z') });
  const originFile = (file) => { git(run, 'fetch', '-q', 'origin', 'main'); return git(run, 'show', `origin/main:${file}`); };
  return { commit, addPr, bump, git, run, dev, origin, originFile, comments, failures, startSha, cleanup: () => fs.rmSync(root, { recursive: true, force: true }) };
}

const version = (s) => v.readVersion(s.originFile('sushi-config.yaml'));

test('bumpMain: nothing pending, earlier changes are not picked up', async (t) => {
  const s = setup(); t.after(s.cleanup);
  assert.equal(await s.bump(), s.startSha);
  assert.equal(version(s), '0.1.0');
  assert.deepEqual(s.failures, []);
});

test('bumpMain: a merged PR gets a version, notes and a tag; a re-run changes nothing', async (t) => {
  const s = setup(); t.after(s.cleanup);
  s.addPr(s.commit('input/pagecontent/consent.md', 'neu'), 7, 'version:minor', NOTE);
  const sha = await s.bump();
  assert.equal(version(s), '0.2.0');
  const notes = s.originFile('input/pagecontent/ReleaseNotes.md');
  assert.match(notes, /Kopf\n\n### 0\.2\.0 \(03\.11\.2026\)\n\nEinstufung: Minor\n\n- `fix` Tippfehler.*\n\n### 0\.1\.0 –/);
  assert.equal(s.git(s.run, 'ls-remote', 'origin', 'refs/tags/v0.2.0^{}').split('\t')[0], sha);
  assert.equal(await s.bump(), sha);
  assert.equal(version(s), '0.2.0');
});

test('bumpMain: several pending PRs share one version with the highest level', async (t) => {
  const s = setup(); t.after(s.cleanup);
  s.addPr(s.commit('input/pagecontent/a.md', 'a'), 7, 'version:patch', '## Release Note\n- `fix` A');
  s.addPr(s.commit('input/pagecontent/b.md', 'b'), 8, 'version:major', '## Release Note\n- `change` B');
  s.addPr(s.commit('README.md', 'c'), 9, 'version:none', '', ['README.md']);
  await s.bump();
  assert.equal(version(s), '1.0.0');
  const notes = s.originFile('input/pagecontent/ReleaseNotes.md');
  assert.ok(notes.indexOf('- `fix` A') < notes.indexOf('- `change` B'));
});

test('bumpMain: only version:none builds without a new version', async (t) => {
  const s = setup(); t.after(s.cleanup);
  const sha = s.commit('README.md', 'c');
  s.addPr(sha, 9, 'version:none', '', ['README.md']);
  assert.equal(await s.bump(), sha);
  assert.equal(version(s), '0.1.0');
});

test('bumpMain: a missing decision stops everything, a fix on the PR and a re-run recover', async (t) => {
  const s = setup(); t.after(s.cleanup);
  const sha = s.commit('input/pagecontent/a.md', 'a');
  s.addPr(sha, 7, null, NOTE);
  assert.equal(await s.bump(), null);
  assert.equal(version(s), '0.1.0');
  assert.match(s.failures[0], /PR #7/);
  assert.equal(s.comments.length, 1);

  assert.equal(await s.bump(), null);
  assert.equal(s.comments.length, 1, 're-run updates the comment');

  s.addPr(sha, 7, 'version:patch', NOTE);
  assert.ok(await s.bump());
  assert.equal(version(s), '0.1.1');
  assert.equal(s.comments.length, 0, 'stop comment is removed');
});

test('bumpMain: direct pushes need a manual decision unless readers see nothing', async (t) => {
  const s = setup(); t.after(s.cleanup);
  s.commit('custom-template', 'pointer');
  assert.ok(await s.bump(), 'template pointer passes');
  assert.equal(version(s), '0.1.0');

  s.commit('input/pagecontent/a.md', 'a');
  assert.equal(await s.bump(), null);
  assert.match(s.failures[0], /Direkte Pushes/);

  assert.equal(await s.bump({ DIRECT_LEVEL: 'patch', DIRECT_NOTE: 'kein Format' }), null);
  assert.ok(await s.bump({ DIRECT_LEVEL: 'patch', DIRECT_NOTE: '- `fix` Korrektur' }));
  assert.equal(version(s), '0.1.1');
});

test('bumpMain: direct_level none publishes without a version', async (t) => {
  const s = setup(); t.after(s.cleanup);
  const sha = s.commit('input/pagecontent/a.md', 'a');
  assert.equal(await s.bump({ DIRECT_LEVEL: 'none' }), sha);
  assert.equal(version(s), '0.1.0');
});

test('bumpMain: a rejected push is decided again', async (t) => {
  const s = setup(); t.after(s.cleanup);
  s.addPr(s.commit('input/pagecontent/a.md', 'a'), 7, 'version:patch', '## Release Note\n- `fix` A');
  // Rejects the first push of the run clone, then lets everything through.
  const flag = path.join(s.origin, 'rejected-once').replace(/\\/g, '/');
  fs.writeFileSync(path.join(s.origin, 'hooks', 'pre-receive'), `#!/bin/sh\nif [ ! -f "${flag}" ]; then touch "${flag}"; exit 1; fi\nexit 0\n`, { mode: 0o755 });
  await s.bump();
  assert.equal(version(s), '0.1.1');
  assert.deepEqual(s.failures, []);
});
