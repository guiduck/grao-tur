#!/bin/bash
set -euo pipefail
cd /srv/grao-tur
repo=https://github.com/guiduck/grao-tur.git
export GIT_DIR="$PWD/repo.git"
if [[ ! -f "$GIT_DIR/HEAD" ]]; then git init --bare -q --initial-branch=master; fi
git fetch -q --depth=1 --no-tags "$repo" refs/heads/master
rev=$(git rev-parse --verify 'FETCH_HEAD^{commit}')
old=$(readlink public/current || true)
[[ $old != "$rev" ]] || exit 0

# Serve only static files. No checkout hooks, build commands or infrastructure
# settings from the incoming commit run on the host.
stage=$(mktemp -d public/.incoming-XXXXXXXX)
trap 'rm -rf -- "$stage"; rm -f public/.next' EXIT
git archive "$rev" index.html graotur | tar -x -C "$stage" --no-same-owner
if [[ -n $(find "$stage" ! -type f ! -type d -print -quit) ]]; then
  echo 'Release rejeitada por conter links ou arquivos especiais' >&2
  exit 1
fi
for file in index.html graotur/{site.css,site.js,three.js,chegada.jpg}; do
  test -s "$stage/$file"
done
rm -f "$stage"/graotur/{README.md,embutir.cjs,vendor-entry.js}
printf '%s\n' "$rev" > "$stage/version.txt"
chmod -R a+rX "$stage"
if [[ ! -d public/$rev ]]; then mv "$stage" "public/$rev"; fi
activate() {
  ln -s "$1" public/.next
  mv -Tf public/.next public/current
}
activate "$rev"
if ! curl -fsS --max-time 5 --retry 2 --retry-connrefused http://127.0.0.1:3188/index.html | cmp -s - "public/$rev/index.html"; then
  if [[ $old =~ ^[0-9a-f]{40}$ ]]; then activate "$old"; fi
  echo 'Falha na verificação HTTP da publicação' >&2
  exit 1
fi
for dir in public/*; do
  name=${dir##*/}
  if [[ $name =~ ^[0-9a-f]{40}$ && $name != "$rev" && $name != "$old" ]]; then
    rm -rf -- "$dir"
  fi
done
echo "Publicado $rev"
