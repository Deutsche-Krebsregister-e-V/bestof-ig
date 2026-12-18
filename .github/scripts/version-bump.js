// Version bump and release notes for the IG.
//
// A pull request carries its decision: exactly one label version:major|minor|
// patch|none and, unless "none", a "Release Note" section in its description.
// checkPullRequest shows a missing decision as a red check. On a private repo
// of the GitHub Free plan that check cannot block the merge, so bumpMain is the
// actual gate: it stops the run on main before anything is built or published
// when a merged change has no valid decision.
//
// bumpMain is stateless. It looks at everything on main since the last bump
// commit, so a run that got cancelled by the next merge loses nothing, and a
// re-run after a fix finds the same work or none. Several pending PRs end up in
// one version with the highest of their levels.

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { upsertComment } = require('./pr-comment.js');

const LEVELS = ['major', 'minor', 'patch', 'none'];
const LEVEL_NAMES = { major: 'Major', minor: 'Minor', patch: 'Patch' };
const LABEL_PREFIX = 'version:';
const STOP_MARKER = '<!-- version-gate -->';
const SUSHI_CONFIG = 'sushi-config.yaml';
const RELEASE_NOTES = 'input/pagecontent/ReleaseNotes.md';
const SELF = '.github/scripts/version-bump.js';
const BUMP_GREP = '^Version [0-9]+\\.[0-9]+\\.[0-9]+ \\[version-bump\\]$';
// Changes here reach the readers of the IG and therefore need a version.
const READER_PATHS = /^(input\/|sushi-config\.yaml$)/;
const NOTE_LINE = /^- `(add|change|fix|remove)` +(\S.*)$/;
// Readers have no access to the repositories and do not know the numbering of
// the source documents.
const FORBIDDEN_IN_NOTE = [
  [/github\.com/i, 'einen GitHub-Link'],
  [/(^|[\s(])#\d+\b/, 'eine PR- oder Issue-Nummer'],
  [/\bLG-\d+\b/, 'einen Leistungsbereich des Projekts'],
  [/\b(M[1-8]|MS\d+)\b|Meilenstein/, 'einen Meilenstein'],
];

function parseReleaseNote(body) {
  const text = String(body || '').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  const section = text.match(/^##[ \t]+Release Notes?[ \t]*\n([\s\S]*?)(?=^##[ \t]|(?![\s\S]))/m);
  if (!section) return { bullets: [], errors: ['Der Abschnitt „## Release Note“ fehlt in der PR-Beschreibung.'] };

  const bullets = [];
  const errors = [];
  for (const line of section[1].split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (!NOTE_LINE.test(line)) {
      errors.push(`Release Note: „${line}“ hat nicht die Form „- \`art\` Text“; die Art ist add, change, fix oder remove.`);
      continue;
    }
    for (const [pattern, what] of FORBIDDEN_IN_NOTE) {
      if (pattern.test(line)) errors.push(`Release Note: „${line}“ enthält ${what}. Leser des IG können das nicht auflösen.`);
    }
    bullets.push(line);
  }
  if (!bullets.length && !errors.length) errors.push('Der Abschnitt „## Release Note“ ist leer.');
  return { bullets, errors };
}

// labels: names, files: paths changed by the PR.
function validateDecision({ labels, body, files }) {
  const chosen = labels.filter((l) => l.startsWith(LABEL_PREFIX)).map((l) => l.slice(LABEL_PREFIX.length));
  if (chosen.length !== 1) {
    return {
      level: null,
      bullets: [],
      errors: [`Es muss genau ein Label version:major, version:minor, version:patch oder version:none gesetzt sein (gefunden: ${chosen.length}).`],
    };
  }
  const level = chosen[0];
  if (!LEVELS.includes(level)) return { level: null, bullets: [], errors: [`Unbekanntes Label ${LABEL_PREFIX}${level}.`] };
  if (level === 'none') {
    const visible = files.filter((f) => READER_PATHS.test(f));
    const errors = visible.length
      ? [`version:none passt nicht, der PR ändert Inhalte für Leser: ${visible.join(', ')}.`]
      : [];
    return { level, bullets: [], errors };
  }
  return { level, ...parseReleaseNote(body) };
}

function nextVersion(version, level) {
  const m = String(version).match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!m) throw new Error(`Version „${version}“ ist nicht major.minor.patch.`);
  const [major, minor, patch] = m.slice(1).map(Number);
  if (level === 'major') return `${major + 1}.0.0`;
  if (level === 'minor') return `${major}.${minor + 1}.0`;
  if (level === 'patch') return `${major}.${minor}.${patch + 1}`;
  throw new Error(`Unbekannte Stufe „${level}“.`);
}

function highestLevel(levels) {
  return ['major', 'minor', 'patch'].find((l) => levels.includes(l)) || null;
}

function readVersion(config) {
  const m = config.match(/^version:[ \t]*(\S+)/m);
  if (!m) throw new Error(`Kein Feld version in ${SUSHI_CONFIG}.`);
  return m[1];
}

function setVersion(config, version) {
  readVersion(config);
  return config.replace(/^version:[ \t]*\S+/m, `version: ${version}`);
}

function insertReleaseNotes(page, { version, date, level, bullets }) {
  const eol = page.includes('\r\n') ? '\r\n' : '\n';
  const entry = [`### ${version} (${date})`, '', `Einstufung: ${LEVEL_NAMES[level]}`, '', ...bullets, '', ''].join(eol);
  const first = page.search(/^### /m);
  if (first >= 0) return page.slice(0, first) + entry + page.slice(first);
  return `${page.replace(/\s*$/, '')}${eol}${eol}${entry}`;
}

function berlinDate(now = new Date()) {
  return now.toLocaleDateString('de-DE', {
    timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

async function checkPullRequest({ github, core, context }) {
  const { owner, repo } = context.repo;
  const pull_number = context.payload.pull_request.number;
  // Read fresh: on a re-run the event payload still has the old labels and text.
  const { data: pr } = await github.rest.pulls.get({ owner, repo, pull_number });
  const files = await github.paginate(github.rest.pulls.listFiles, { owner, repo, pull_number, per_page: 100 });
  const { level, errors } = validateDecision({
    labels: pr.labels.map((l) => l.name),
    body: pr.body,
    files: files.map((f) => f.filename),
  });
  if (errors.length) {
    core.setFailed(`Versionsentscheidung unvollständig:\n${errors.join('\n')}`);
    return;
  }
  core.info(`Versionsentscheidung: ${level}`);
}

// Everything on main since the last bump, split into merged PRs and direct
// pushes. Before the first bump the start is the commit that added this script:
// earlier changes were never classified and are not picked up retroactively.
async function collectPending({ github, owner, repo, git }) {
  const start = git('log', '--first-parent', '--extended-regexp', `--grep=${BUMP_GREP}`, '-1', '--format=%H', 'HEAD')
    || git('log', '--first-parent', '--diff-filter=A', '-1', '--format=%H', 'HEAD', '--', SELF);
  if (!start) throw new Error(`Startpunkt nicht gefunden: weder ein Bump-Commit noch ${SELF} in der Historie.`);

  const pulls = new Map();
  const direct = [];
  const commits = git('rev-list', '--first-parent', '--reverse', `${start}..HEAD`).split('\n').filter(Boolean);
  for (const sha of commits) {
    const { data } = await github.rest.repos.listPullRequestsAssociatedWithCommit({ owner, repo, commit_sha: sha });
    const merged = data.filter((p) => p.merged_at && p.base.ref === 'main');
    if (merged.length) {
      for (const pr of merged) pulls.set(pr.number, pr);
    } else if (git('diff', '--name-only', `${sha}^1`, sha).split('\n').some((f) => READER_PATHS.test(f))) {
      direct.push(sha);
    }
  }
  return { pulls: [...pulls.values()].sort((a, b) => a.number - b.number), direct };
}

function stopComment({ errors, runUrl }) {
  return [
    STOP_MARKER,
    '**Veröffentlichung gestoppt:** Für diesen PR fehlt eine gültige Versionsentscheidung, der IG wird nicht gebaut.',
    '',
    ...errors.map((e) => `- ${e}`),
    '',
    `Bitte Label und Beschreibung hier am PR korrigieren und dann den [Lauf](${runUrl}) neu starten (*Re-run failed jobs*).`,
  ].join('\n');
}

async function clearStopComment({ github, owner, repo, prNumber }) {
  const comments = await github.paginate(github.rest.issues.listComments, {
    owner, repo, issue_number: prNumber, per_page: 100,
  });
  for (const c of comments.filter((x) => String(x.body).includes(STOP_MARKER))) {
    await github.rest.issues.deleteComment({ owner, repo, comment_id: c.id });
  }
}

// Decides on what is pending. Returns errors or the level and notes to apply.
async function decide({ github, core, owner, repo, pending, direct: directInput, runUrl }) {
  const levels = [];
  const bullets = [];
  const errors = [];

  for (const pr of pending.pulls) {
    const files = await github.paginate(github.rest.pulls.listFiles, { owner, repo, pull_number: pr.number, per_page: 100 });
    const d = validateDecision({
      labels: pr.labels.map((l) => l.name),
      body: pr.body,
      files: files.map((f) => f.filename),
    });
    if (d.errors.length) {
      errors.push(...d.errors.map((e) => `PR #${pr.number}: ${e}`));
      await upsertComment({
        github, core, owner, repo, prNumber: pr.number,
        body: stopComment({ errors: d.errors, runUrl }), marker: STOP_MARKER,
      });
      continue;
    }
    levels.push(d.level);
    bullets.push(...d.bullets);
  }

  if (pending.direct.length) {
    const label = pending.direct.map((s) => s.slice(0, 7)).join(', ');
    const d = validateDecision({
      labels: directInput.level ? [`${LABEL_PREFIX}${directInput.level}`] : [],
      body: `## Release Note\n${directInput.note || ''}\n`,
      files: [],
    });
    if (directInput.level === 'none') {
      core.warning(`Direkte Pushes ${label} ohne neue Version veröffentlicht (manuell so entschieden).`);
    } else if (d.errors.length) {
      const detail = directInput.level ? ` ${d.errors.join(' ')}` : '';
      errors.push(`Direkte Pushes ohne PR ändern Inhalte für Leser (${label}). Workflow manuell auf main starten und direct_level sowie direct_note angeben.${detail}`);
    } else {
      levels.push(d.level);
      bullets.push(...d.bullets);
    }
  }
  return { level: highestLevel(levels), bullets, errors };
}

// Returns the commit to build, or null when the gate stopped the run.
async function bumpMain({ github, core, context, env = process.env, cwd = process.cwd(), now = new Date() }) {
  const { owner, repo } = context.repo;
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const runUrl = `${context.serverUrl}/${owner}/${repo}/actions/runs/${context.runId}`;
  const directInput = { level: env.DIRECT_LEVEL || '', note: env.DIRECT_NOTE || '' };

  git('config', 'user.name', 'github-actions[bot]');
  git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');

  // A merge can land while this runs; then the push is rejected and the whole
  // decision is made again on the new state.
  for (let attempt = 1; ; attempt++) {
    git('fetch', '--quiet', 'origin', 'main');
    git('checkout', '--quiet', '-B', 'main', 'origin/main');

    const pending = await collectPending({ github, owner, repo, git });
    const { level, bullets, errors } = await decide({ github, core, owner, repo, pending, direct: directInput, runUrl });
    if (errors.length) {
      core.setFailed(`Keine Veröffentlichung, Versionsentscheidung fehlt:\n${errors.join('\n')}`);
      return null;
    }
    for (const pr of pending.pulls) await clearStopComment({ github, owner, repo, prNumber: pr.number });

    if (!level) {
      core.info('Nichts zu versionieren.');
      return git('rev-parse', 'HEAD');
    }

    const configPath = path.join(cwd, SUSHI_CONFIG);
    const notesPath = path.join(cwd, RELEASE_NOTES);
    const config = fs.readFileSync(configPath, 'utf8');
    const version = nextVersion(readVersion(config), level);
    fs.writeFileSync(configPath, setVersion(config, version));
    fs.writeFileSync(notesPath, insertReleaseNotes(fs.readFileSync(notesPath, 'utf8'), {
      version, date: berlinDate(now), level, bullets,
    }));
    git('add', SUSHI_CONFIG, RELEASE_NOTES);
    // "[skip ci]" in the body: pushed with a personal token (see the version job),
    // the commit would otherwise start a second run that cancels this one. The
    // subject line stays as BUMP_GREP expects it.
    git('commit', '--quiet', '-m', `Version ${version} [version-bump]`, '-m', '[skip ci]');
    git('tag', '-f', '-a', `v${version}`, '-m', [`Version ${version}`, '', `Einstufung: ${LEVEL_NAMES[level]}`, '', ...bullets].join('\n'));
    try {
      git('push', '--quiet', '--atomic', 'origin', 'HEAD:main', `refs/tags/v${version}`);
      core.info(`Version ${version} (${level}).`);
      return git('rev-parse', 'HEAD');
    } catch (err) {
      git('tag', '-d', `v${version}`);
      if (attempt >= 3) throw err;
      core.warning(`Push abgelehnt (Versuch ${attempt}), neuer Anlauf.`);
    }
  }
}

module.exports = {
  parseReleaseNote,
  validateDecision,
  nextVersion,
  highestLevel,
  readVersion,
  setVersion,
  insertReleaseNotes,
  berlinDate,
  checkPullRequest,
  bumpMain,
};
