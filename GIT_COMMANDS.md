# Git Commands to Push to GitHub

## Step 1: Initialize Git Repository
```bash
cd /Users/rogerjin/own_wordle
git init
```

## Step 2: Add All Files
```bash
git add .
```

## Step 3: Create Initial Commit
```bash
git commit -m "Initial commit: Wordle Stats Tracker browser extension"
```

## Step 4: Create Repository on GitHub
1. Go to https://github.com/new
2. Create a new repository (e.g., `wordle-stats-tracker`)
3. **DO NOT** initialize with README, .gitignore, or license (we already have files)

## Step 5: Add Remote and Push
```bash
# Replace YOUR_USERNAME and REPO_NAME with your actual GitHub username and repository name
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

## Alternative: If you already have a GitHub repo URL
```bash
# Replace with your actual repository URL
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

## Complete Command Sequence (copy-paste ready)
```bash
cd /Users/rogerjin/own_wordle
git init
git add .
git commit -m "Initial commit: Wordle Stats Tracker browser extension"
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

**Remember to replace `YOUR_USERNAME` and `REPO_NAME` with your actual GitHub username and repository name!**
