// Checks the terminology server before the IG build starts. The IG Publisher
// aborts right away when it cannot fetch the server's CapabilityStatement, so
// when the server is down the build runs without it (-tx n/a) instead of
// failing for a reason that has nothing to do with the IG. Such a build has no
// code validation and no expansions of external ValueSets; the check says so in
// the job summary and, on a pull_request run, in a PR comment. The next run that
// reaches the server deletes the comment again -- started by hand or by a new
// commit. On main the run stops instead: what gets published there is always a
// complete build.

const { upsertComment } = require('./pr-comment.js');

const TX_MARKER = '<!-- tx-offline -->';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// "Reachable" means the same thing the IG Publisher checks first: the server
// returns its CapabilityStatement.
async function checkTx({ url, timeoutMs = 30000 }) {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/fhir+json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      return { up: false, reason: `HTTP ${res.status}` };
    }
    const json = await res.json();
    if (json.resourceType !== 'CapabilityStatement') {
      return { up: false, reason: `unerwartete Antwort (${json.resourceType})` };
    }
    return { up: true };
  } catch (error) {
    // fetch() only says "fetch failed"; the cause names DNS, refused, TLS etc.
    return { up: false, reason: error.cause?.code || error.cause?.message || error.message };
  }
}

function formatUtc(date) {
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

function buildOfflineBody({ server, at, reason, runUrl, offlineBuild = true }) {
  const unreachable =
    `Der Terminologieserver \`${server}\` war beim Start des Laufs (${formatUtc(at)}) nicht erreichbar ` +
    `(Meldung: \`${reason}\`).`;
  if (!offlineBuild) {
    return [
      TX_MARKER,
      '### Terminologieserver nicht erreichbar',
      `${unreachable} Veröffentlicht wird nur ein vollständiger Build, deshalb wurde der Build nicht gestartet.`,
      'Bitte den Lauf später neu starten (*Re-run failed jobs*).',
      `[Workflow run](${runUrl})`,
    ].join('\n\n');
  }
  return [
    TX_MARKER,
    '### Build ohne Terminologieserver',
    `${unreachable} Der IG wird deshalb ohne Terminologieserver gebaut (\`-tx n/a\`): ` +
      'Codes werden nicht gegen ihre CodeSystems und ValueSets geprüft, und Expansionen externer ValueSets fehlen ' +
      'in der Ausgabe. Das Validierungsergebnis ist entsprechend unvollständig.',
    'Für einen vollständigen Build den Lauf später neu starten (*Re-run all jobs*) oder einen neuen Commit pushen. ' +
      'Erreicht ein Lauf den Server wieder, wird der Hinweis im PR gelöscht.',
    `[Workflow run](${runUrl})`,
  ].join('\n\n');
}

// A failing comment must not change the outcome of the check (e.g. a fork PR
// only gets a read-only token), so comment errors are logged and swallowed.
async function writeOfflineComment({ github, core, owner, repo, prNumber, body }) {
  if (!prNumber) {
    return;
  }
  try {
    await upsertComment({ github, core, owner, repo, prNumber, marker: TX_MARKER, body });
  } catch (error) {
    core.warning(`Could not write TX offline comment on PR #${prNumber}: ${error.message}`);
  }
}

async function deleteOfflineComments({ github, core, owner, repo, prNumber }) {
  if (!prNumber) {
    return;
  }
  try {
    const comments = await github.paginate(github.rest.issues.listComments, {
      owner,
      repo,
      issue_number: prNumber,
      per_page: 100,
    });
    for (const c of comments.filter((c) => typeof c.body === 'string' && c.body.includes(TX_MARKER))) {
      await github.rest.issues.deleteComment({ owner, repo, comment_id: c.id });
      core.info(`Deleted TX offline comment ${c.id} on PR #${prNumber}`);
    }
  } catch (error) {
    core.warning(`Could not delete TX offline comment on PR #${prNumber}: ${error.message}`);
  }
}

// Returns true when the server is reachable. A few quick retries ride out a
// single dropped request without turning the check into a wait. When it is
// not reachable, the note goes to the job summary (every run) and to the PR
// (pull_request runs only). offlineBuild says whether the run goes on without
// the server (-tx n/a) or stops; it only changes the wording.
async function ensureTx({
  github, core, owner, repo, prNumber, server, runUrl, offlineBuild = true, attempts = 3, retrySeconds = 10,
}) {
  const url = `${server.replace(/\/$/, '')}/r4/metadata?_summary=true`;
  let reason;

  for (let i = 1; i <= attempts; i++) {
    let up;
    ({ up, reason } = await checkTx({ url }));
    if (up) {
      core.info(`${server} is reachable.`);
      await deleteOfflineComments({ github, core, owner, repo, prNumber });
      return true;
    }
    core.warning(`${server} is not reachable (attempt ${i}/${attempts}): ${reason}`);
    if (i < attempts) {
      await sleep(retrySeconds * 1000);
    }
  }

  const body = buildOfflineBody({ server, at: new Date(), reason, runUrl, offlineBuild });
  await core.summary.addRaw(body.replace(TX_MARKER, '').trim()).write();
  await writeOfflineComment({ github, core, owner, repo, prNumber, body });
  return false;
}

module.exports = {
  TX_MARKER,
  buildOfflineBody,
  checkTx,
  ensureTx,
};
