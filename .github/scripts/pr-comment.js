// Posts the IG validation result and the preview link on a pull request.
// Validation: every PR builds through its own pull_request run here, so that run
// already knows which PR it belongs to -- no artifact replay is needed.
// Preview: published by the push run of the branch, which looks up the open PRs
// of its branch with openPullRequestsForBranch() and updates their comment.

const MARKER = '<!-- ig-validation -->';
const PREVIEW_MARKER = '<!-- ig-preview -->';

// Comments are capped at 65536 characters, and a run with many findings can
// exceed that. Keep room for the closing line.
const LIMIT = 60000;

// Returns null when there is nothing worth posting.
function buildBody({ validation, runUrl }) {
  let report = (validation || '').trim();

  if (!report) {
    return null;
  }

  if (report.length > LIMIT) {
    report =
      report.slice(0, LIMIT) +
      `\n\n_Truncated — see the [full validation summary](${runUrl})._`;
  }

  return [MARKER, report, `[Workflow run](${runUrl})`].join('\n\n');
}

// Base address of the GitHub Pages site. Without a custom domain it is
// https://<owner>.github.io/<repo>; the repo variable PAGES_BASE_URL overrides
// it once a custom domain is configured.
function pagesBaseUrl({ owner, repo, override }) {
  const base = (override || '').trim() || `https://${owner.toLowerCase()}.github.io/${repo}`;
  return base.replace(/\/+$/, '');
}

// Link to the preview published under preview/<name>/ on GitHub Pages (see
// preview-name.sh and publish-pages.sh). GitHub Pages needs a moment after the
// push, so the link may 404 or show the previous build briefly.
function buildPreviewBody({ baseUrl, name, sha, source }) {
  const from = source ? ` aus \`${source}\`` : '';
  return [
    PREVIEW_MARKER,
    '### IG-Vorschau',
    `<${baseUrl}/preview/${name}/>`,
    `Build von \`${sha.slice(0, 7)}\`${from}. ` +
      'GitHub Pages braucht nach dem Push ein bis zwei Minuten, bis die Vorschau den neuen Stand zeigt. ' +
      'Die Vorschau ist öffentlich erreichbar und wird entfernt, sobald der Branch gelöscht ist.',
  ].join('\n\n');
}

// Open pull requests whose head is the given branch of this repository.
// Usually none or one; a branch can be the head of PRs against several bases.
async function openPullRequestsForBranch({ github, owner, repo, branch }) {
  return github.paginate(github.rest.pulls.list, {
    owner,
    repo,
    state: 'open',
    head: `${owner}:${branch}`,
    per_page: 100,
  });
}

async function upsertComment({ github, core, owner, repo, prNumber, body, marker = MARKER }) {
  // Paginated on purpose: the marker comment is the oldest one on the PR, so on
  // a busy PR it sits past the first page. Missing it would post a duplicate
  // instead of updating the existing comment.
  const comments = await github.paginate(github.rest.issues.listComments, {
    owner,
    repo,
    issue_number: prNumber,
    per_page: 100,
  });

  const existing = comments.find(
    (c) => typeof c.body === 'string' && c.body.includes(marker)
  );

  if (existing) {
    await github.rest.issues.updateComment({
      owner,
      repo,
      comment_id: existing.id,
      body,
    });
    core.info(`Updated comment ${marker} on PR #${prNumber}`);
  } else {
    await github.rest.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body,
    });
    core.info(`Created comment ${marker} on PR #${prNumber}`);
  }
}

module.exports = {
  MARKER,
  PREVIEW_MARKER,
  buildBody,
  buildPreviewBody,
  pagesBaseUrl,
  openPullRequestsForBranch,
  upsertComment,
};
