#!/bin/bash
# بيرفع رقم النسخة كل بناء، عشان التطبيق اللي على تليفون الطالب يتحدّث صح
set -e
cd "$(dirname "$0")"
VFILE=version.json
if [ ! -f "$VFILE" ]; then echo '{"code":1,"name":"1.0.0"}' > $VFILE; fi
python3 - <<'PY'
import json
d=json.load(open('version.json'))
d['code']=int(d['code'])+1
major,minor,patch = d['name'].split('.')
d['name']=f"{major}.{minor}.{int(patch)+1}"
json.dump(d,open('version.json','w'))
print("version ->", d['code'], d['name'])
PY
python3 - <<'PY'
import json, re, pathlib
d=json.load(open('version.json'))
# app.json (لو prebuild اتعاد)
p=pathlib.Path('app.json'); a=json.load(p.open())
a['expo']['android']['versionCode']=d['code']
a['expo']['version']=d['name']
json.dump(a,p.open('w'),ensure_ascii=False,indent=2)
# build.gradle المولّد (لو المشروع المولّد موجود؛ prebuild بيعيد كتابته من app.json)
p=pathlib.Path('android/app/build.gradle')
if p.exists():
    s=p.read_text()
    s=re.sub(r'versionCode \d+', f"versionCode {d['code']}", s)
    s=re.sub(r'versionName "[^"]*"', f'versionName "{d["name"]}"', s)
    p.write_text(s)
    print("build.gradle updated")
else:
    print("no android project here — app.json only")
PY
