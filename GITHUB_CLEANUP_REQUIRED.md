# GitHub Cleanup Required - TypeScript Errors

This document lists all the files with GitHub dependencies that need to be fixed or removed.

## Files to Delete Entirely

These files are GitHub-specific and should be removed:

```bash
# Routes
rm -rf apps/open-swe/src/routes/github/

# GitHub utilities  
rm -rf apps/open-swe/src/utils/github/

# GitHub security
rm apps/open-swe/src/security/github.ts

# GitHub-specific nodes
rm apps/open-swe/src/graphs/manager/nodes/initialize-github-issue.ts
rm apps/open-swe/src/graphs/programmer/nodes/open-pr.ts
```

## Files to Refactor (Remove GitHub Imports)

### Manager Graph
- `src/graphs/manager/index.ts` - Remove `initializeGithubIssue` import
- `src/graphs/manager/nodes/classify-message/index.ts` - Remove GitHub API imports
- `src/graphs/manager/nodes/create-new-session.ts` - Remove GitHub imports
- `src/graphs/manager/nodes/start-planner.ts` - Remove GitHub token imports

### Planner Graph  
- `src/graphs/planner/nodes/determine-needs-context.ts` - Remove GitHub issue imports
- `src/graphs/planner/nodes/generate-message/index.ts` - Remove GitHub imports
- `src/graphs/planner/nodes/prepare-state.ts` - Remove GitHub API imports
- `src/graphs/planner/nodes/proposed-plan.ts` - Remove GitHub plan/task imports

### Programmer Graph
- `src/graphs/programmer/index.ts` - Remove `openPullRequest` import
- `src/graphs/programmer/nodes/generate-conclusion.ts` - Remove GitHub task imports
- `src/graphs/programmer/nodes/generate-message/index.ts` - Remove GitHub imports
- `src/graphs/programmer/nodes/handle-completed-task.ts` - Remove GitHub task imports
- `src/graphs/programmer/nodes/request-help.ts` - Remove GitHub plan imports
- `src/graphs/programmer/nodes/update-plan.ts` - Remove GitHub task imports

### Reviewer Graph
- `src/graphs/reviewer/nodes/final-review.ts` - Remove GitHub task imports

### Shared/Utils
- `src/graphs/shared/initialize-sandbox.ts` - Remove `getGitHubTokensFromConfig`, fix `pullLatestChanges` and `cloneRepo` calls
- `src/security/auth.ts` - Remove all GitHub auth functions
- `src/tools/reply-to-review-comment.ts` - Remove or refactor entirely
- `src/utils/sandbox.ts` - Fix function signatures
- `src/utils/user-request.ts` - Remove GitHub message imports

### Tests
- `src/__tests__/extract-linked-issues.test.ts` - Delete (GitHub-specific)
- `src/__tests__/git-file-validation.test.ts` - Delete (GitHub-specific)
- `evals/evaluator.ts` - Fix function call signatures
- `langbench/evaluator.eval.ts` - Remove GitHub imports

## Quick Start: Delete GitHub Directories

Run this to remove the main GitHub code:

```bash
cd /Users/ericwood/dev/projects/ChainCraft/game-builder-workspace/chaincraft-swe

# Delete GitHub-specific directories
rm -rf apps/open-swe/src/routes/github
rm -rf apps/open-swe/src/utils/github  
rm apps/open-swe/src/security/github.ts

# Delete GitHub-specific tests
rm apps/open-swe/src/__tests__/extract-linked-issues.test.ts
rm apps/open-swe/src/__tests__/git-file-validation.test.ts

# Delete GitHub-specific nodes
rm apps/open-swe/src/graphs/manager/nodes/initialize-github-issue.ts
rm apps/open-swe/src/graphs/programmer/nodes/open-pr.ts
rm apps/open-swe/src/tools/reply-to-review-comment.ts
```

After deleting these, you'll need to fix the import statements in the remaining files.

## Next Steps

1. Run the delete commands above
2. Fix remaining import errors one file at a time
3. Focus on keeping local mode functionality intact
4. Test that the build works after each major change
