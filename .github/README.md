# GitHub CI/CD Setup

This repository includes GitHub Actions workflows for continuous integration and deployment.

## Workflows

### 1. CI (`ci.yml`)
Runs on every push and pull request to `main`:
- ✅ Builds the package (Node.js 18.x and 20.x)
- ✅ TypeScript type checking
- ✅ Package validation
- ✅ Verifies build output files

### 2. PR Check (`pr-check.yml`)
Runs on pull requests to `main`:
- ✅ Validates build
- ✅ Type checks
- ✅ Comments on PR when checks pass

### 3. Release (`release.yml`)
Runs when a version tag is pushed (e.g., `v1.0.0`):
- ✅ Builds and tests
- ✅ Publishes to npm (requires `NPM_TOKEN` secret)

## Branch Protection Setup

To protect the `main` branch and require PRs:

1. Go to: `Settings` → `Branches`
2. Add rule for branch pattern: `main`
3. Enable:
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass (select CI jobs)
   - ✅ Require conversation resolution
   - ✅ Restrict who can push (optional - allows only you)

See [BRANCH_PROTECTION.md](./BRANCH_PROTECTION.md) for detailed instructions.

## CODEOWNERS

The `.github/CODEOWNERS` file automatically assigns you as a reviewer on all PRs.

## PR Template

Pull requests will use the template in `.github/pull_request_template.md` to ensure consistent PR descriptions.

## Secrets Required

For automatic npm publishing on releases:
- `NPM_TOKEN`: Your npm authentication token (create at npmjs.com)

To add secrets:
1. Go to: `Settings` → `Secrets and variables` → `Actions`
2. Click "New repository secret"
3. Add `NPM_TOKEN` with your npm token

