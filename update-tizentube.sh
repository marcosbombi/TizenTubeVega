set -e
v="$1"; test -n "$v"
curl -fsSL "https://cdn.jsdelivr.net/npm/@foxreis/tizentube@$v/dist/userScript.js" -o /tmp/tt.js
python3 -c 'import json;print("export const TIZENTUBE_SCRIPT: string = "+json.dumps(open("/tmp/tt.js",encoding="utf-8").read())+";")' > vega-app/src/tizenTubeScript.ts
echo "$v" > vega-app/tizentube.version
