#!/bin/bash
# Packages the WordPress plugin with the current engine: ./build.sh  ->  dist/hyperweb-access-widget-<version>.zip
# and dist/update.json, which tells sites about that version. Attach both to the GitHub release.
set -euo pipefail
cd "$(dirname "$0")"
name=hyperweb-access-widget
engine=$(sed -n "s/^  var VERSION = '\(.*\)';/\1/p" ../access-widget.js)
header=$(sed -n 's/^ \* Version: *//p' $name/$name.php)
const=$(sed -n "s/^define( 'HWAW_VERSION', '\(.*\)' );/\1/p" $name/$name.php)
if [ -z "$engine" ] || [ "$engine" != "$header" ] || [ "$engine" != "$const" ]; then
  echo "Versions differ: engine '$engine', plugin header '$header', HWAW_VERSION '$const'. Make them match first." >&2; exit 1
fi
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp -R $name "$tmp/"; cp ../access-widget.js "$tmp/$name/"; find "$tmp" -name .DS_Store -delete
mkdir -p dist
python3 - "$engine" $name/$name.php ../CHANGELOG.md > "$tmp/update.json" <<'PY'
import json, re, sys
version, plugin, log = sys.argv[1], open(sys.argv[2]).read(), open(sys.argv[3]).read()
entry = re.search(r'^## ' + re.escape(version) + r' - (\d{4}-\d\d-\d\d)\n(.*?)(?=^## |\Z)', log, re.M | re.S)
changes = re.findall(r'^- (.+)', entry.group(2), re.M) if entry else []
if not changes:
    sys.exit('CHANGELOG.md has no entry for ' + version + '. Add one first.')
header = lambda k: re.search(r'^ \* ' + k + r': *(\S+)', plugin, re.M).group(1)
print(json.dumps({'version': version, 'date': entry.group(1), 'requires': header('Requires at least'),
                  'requires_php': header('Requires PHP'), 'changes': changes}, indent=2, ensure_ascii=False))
PY
out="$PWD/dist/$name-$engine.zip"; rm -f "$out"
(cd "$tmp" && zip -qrX "$out" $name)
mv "$tmp/update.json" dist/update.json
echo "$out"
echo "$PWD/dist/update.json"
