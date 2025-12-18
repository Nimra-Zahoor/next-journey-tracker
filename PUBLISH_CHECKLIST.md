# 📦 Pre-Publish Checklist

## ✅ Completed

- [x] **Package name**: Updated to `next-journey-tracker` (matches README)
- [x] **Entry points**: Added `main`, `module`, `types`, and `exports` fields
- [x] **Build configuration**: Updated to output both CJS and ESM formats
- [x] **Files field**: Specified what gets published (dist, README.md, LICENSE)
- [x] **.npmignore**: Created to exclude source files and dev dependencies
- [x] **Repository fields**: Added repository, bugs, and homepage URLs
- [x] **Keywords**: Enhanced with relevant search terms
- [x] **Peer dependencies**: Updated with proper version ranges
- [x] **Side effects**: Marked as side-effect free for tree-shaking
- [x] **Engines**: Specified Node.js version requirement
- [x] **Prepublish script**: Added to auto-build before publishing

## 🔍 Before Publishing

1. **Verify package name availability**:
   ```bash
   npm view next-journey-tracker
   ```
   If it returns 404, the name is available.

2. **Update repository URL** (if different):
   - Update `repository.url` in package.json if your GitHub repo URL is different

3. **Test the build**:
   ```bash
   npm run build
   ```

4. **Verify dist folder contents**:
   - `dist/index.js` (CJS)
   - `dist/index.mjs` (ESM)
   - `dist/index.d.ts` (TypeScript declarations)
   - `dist/index.d.mts` (TypeScript declarations for ESM)

5. **Test locally** (optional):
   ```bash
   npm pack
   # Creates a .tgz file you can test in another project
   ```

6. **Login to npm**:
   ```bash
   npm login
   ```

7. **Publish**:
   ```bash
   npm publish
   ```
   Or for a dry run:
   ```bash
   npm publish --dry-run
   ```

## 📝 Notes

- The package will auto-build before publishing (via `prepublishOnly` script)
- Make sure you're logged into npm with the correct account
- First publish should be `1.0.0` or `0.1.0` (semantic versioning)
- After publishing, you can't unpublish packages older than 72 hours (npm policy)

