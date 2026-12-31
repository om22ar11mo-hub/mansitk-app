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

[ -f "$TOKEN_FILE" ] || { echo "no token file — skipped push"; exit 0; }
T=$(tr -d '\r\n' < "$TOKEN_FILE")
URL="https://x-access-token:$T@$REPO"

# كلون نظيف كل مرة: المجلد المتراكم كان بيقع في تعارض rebase والدفع يبقى صامت
rm -rf "$WORK"
GIT_TERMINAL_PROMPT=0 git clone -q "$URL" "$WORK"
rsync -a --delete --exclude node_modules --exclude android --exclude .git "$SRC/" "$WORK/"
cd "$WORK"
git config user.email "om22ar11mo@gmail.com"
git config user.name "mansitk build"
git add -A
if git diff --cached --quiet; then echo "nothing to push"; exit 0; fi
git -c commit.gpgsign=false commit -q -m "v$VERSION (versionCode $CODE)"
GIT_TERMINAL_PROMPT=0 git push "$URL" HEAD:main
