#!/bin/bash
# بيحفظ نسخة من الكود على GitHub بعد كل بناء، ورسالة الكوميت فيها رقم الإصدار.
# الباسورد/التوكن مش جوه الريبو: بيتقرا من ملف برّه (chmod 600).
set -e
SRC="${SRC:-/workspace/mansitk-app-src}"
WORK="${WORK:-/tmp/mansitk-push}"
TOKEN_FILE="${TOKEN_FILE:-/workspace/mansitk-app-keys/github-token.txt}"
REPO="${REPO:-github.com/om22ar11mo-hub/mansitk-app.git}"

VERSION=$(python3 -c "import json;print(json.load(open('$SRC/app.json'))['expo']['version'])")
CODE=$(python3 -c "import json;print(json.load(open('$SRC/app.json'))['expo']['android']['versionCode'])")

mkdir -p "$WORK"
rsync -a --delete --exclude node_modules --exclude android --exclude .git "$SRC/" "$WORK/"
cd "$WORK"
[ -d .git ] || git init -q
git config user.email "om22ar11mo@gmail.com"
git config user.name "mansitk build"
git add -A
git diff --cached --quiet || git commit -q -m "v$VERSION (versionCode $CODE)"
[ -f "$TOKEN_FILE" ] || { echo "no token file — skipped push"; exit 0; }
T=$(cat "$TOKEN_FILE")
URL="https://x-access-token:$T@$REPO"
# نسحب أي كوميتات موجودة على الريموت الأول، وإلا الدفعة بترفض
GIT_TERMINAL_PROMPT=0 git fetch "$URL" main >/dev/null 2>&1 && git rebase FETCH_HEAD >/dev/null 2>&1 || true
GIT_TERMINAL_PROMPT=0 git push "$URL" HEAD:main
