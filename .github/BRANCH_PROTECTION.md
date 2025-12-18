# Branch Protection Setup Guide

This guide explains how to set up branch protection rules on GitHub so that only you (or authorized maintainers) can merge to the `main` branch.

## Steps to Enable Branch Protection

1. **Go to your repository on GitHub**
   - Navigate to: `https://github.com/Nimra-Zahoor/next-journey-tracker`

2. **Open Settings**
   - Click on the "Settings" tab in your repository

3. **Navigate to Branches**
   - In the left sidebar, click on "Branches"

4. **Add Branch Protection Rule**
   - Click "Add branch protection rule" or "Add rule"
   - In the "Branch name pattern" field, enter: `main`

5. **Configure Protection Rules**
   - ✅ **Require a pull request before merging**
     - Check "Require pull request reviews before merging"
     - Set "Required number of approvals" to `1` (or more if you want)
     - Check "Dismiss stale pull request approvals when new commits are pushed"
     - Check "Require review from Code Owners" (optional)
   
   - ✅ **Require status checks to pass before merging**
     - Check "Require status checks to pass before merging"
     - Check "Require branches to be up to date before merging"
     - Under "Status checks that are required", select:
       - `build (18.x)`
       - `build (20.x)`
       - `lint`
       - `check-package`
   
   - ✅ **Require conversation resolution before merging**
     - Check "Require conversation resolution before merging"
   
   - ✅ **Restrict who can push to matching branches**
     - Check "Restrict pushes that create matching branches"
     - Add yourself as the only person allowed to push directly
   
   - ✅ **Do not allow bypassing the above settings**
     - Check "Do not allow bypassing the above settings" (this ensures even admins follow the rules)

6. **Save the Rule**
   - Click "Create" or "Save changes"

## What This Does

- ✅ All changes to `main` must go through a Pull Request
- ✅ CI checks must pass before merging
- ✅ Only you (or specified maintainers) can merge PRs
- ✅ Direct pushes to `main` are blocked (except for you if you allow it)
- ✅ Ensures code quality and prevents accidental merges

## Alternative: Allow Direct Pushes Only for You

If you want to allow yourself to push directly to `main` but require PRs for others:

1. Don't check "Restrict pushes that create matching branches"
2. Still require PR reviews and status checks
3. This allows you to push directly, but others must use PRs

## Testing the Setup

1. Create a test branch: `git checkout -b test-branch`
2. Make a small change
3. Push and create a PR
4. Verify that:
   - CI checks run automatically
   - You can merge the PR
   - Others (if any) cannot merge without your approval

