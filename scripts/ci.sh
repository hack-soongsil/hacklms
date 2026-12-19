#!/usr/bin/env bash
set -euo pipefail

workdir=$(mktemp -d)
trap 'rm -rf "$workdir"' EXIT

zip -qr -MM "$workdir/hacklms.zip" manifest.json canvas.png src
unzip -q "$workdir/hacklms.zip" -d "$workdir/extension"

(
    cd "$workdir/extension"
    jq -e '
        .manifest_version == 3 and
        (.name | type == "string" and length > 0) and
        (.version | type == "string" and test("^[0-9]+([.][0-9]+){0,3}$")) and
        (.background.service_worker | type == "string") and
        (.action.default_popup | type == "string")
    ' manifest.json > /dev/null || {
        echo "Invalid extension manifest" >&2
        exit 1
    }

    jq -r '
        .icons[], .action.default_popup, .background.service_worker,
        (.content_scripts[] | .js[]?, .css[]?)
    ' manifest.json > "$workdir/resources"
    while IFS= read -r resource; do
        if [[ ! -f "$resource" ]]; then
            echo "Missing manifest resource: $resource" >&2
            exit 1
        fi
    done < "$workdir/resources"

    shopt -s globstar
    for file in src/**/*.js; do
        echo "Checking $file"
        case "$file" in
            src/background/*) node --input-type=module --check < "$file" ;;
            *) node --input-type=commonjs --check < "$file" ;;
        esac
    done
)

if [[ -n ${1:-} ]]; then
    cp "$workdir/hacklms.zip" "$1"
fi
