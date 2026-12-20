#!/usr/bin/env bash
set -eo pipefail

release=$(cd "$(dirname "$0")" && pwd -P)
if [[ ! "$release" =~ /releases/[0-9]+-[0-9]+$ ]]; then
    echo "Expected a staged release directory" >&2
    exit 1
fi
root=$(dirname "$(dirname "$release")")
app=azimut-school
current="$root/current"
previous=
if [[ -L "$current" ]]; then
    previous=$(readlink -f "$current")
    test -f "$previous/.next/BUILD_ID"
elif [[ -e "$current" ]]; then
    echo "Expected current to be a symlink" >&2
    exit 1
elif [[ -f "$root/.next/BUILD_ID" ]]; then
    previous="$root"
fi

export NVM_DIR="$HOME/.nvm"
if [[ -s "$NVM_DIR/nvm.sh" ]]; then
    source "$NVM_DIR/nvm.sh"
fi
set -u
command -v pm2 >/dev/null
command -v curl >/dev/null
cd "$release"
test -s .env.local
test -s .next/BUILD_ID
npm ci --omit=dev

switch_release() {
    local directory=$1
    if [[ "$directory" == "$root" ]]; then
        if [[ -L "$current" ]]; then unlink "$current" || return 1; fi
    else
        ln -s "$directory" "$root/.current-$$" || return 1
        mv -Tf "$root/.current-$$" "$current" || return 1
    fi
    if pm2 describe "$app" >/dev/null 2>&1; then
        pm2 delete "$app" || return 1
    fi
    pm2 start npm --name "$app" --cwd "$directory" -- start -- -H 127.0.0.1 -p 3000 || return 1
    for attempt in {1..15}; do
        if status=$(curl -s --max-time 3 -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/) && [[ "$status" == 200 ]]; then
            pm2 save || return 1
            return 0
        fi
        sleep 1
    done
    return 1
}

if ! switch_release "$release"; then
    echo "Release failed" >&2
    if [[ -n "$previous" ]]; then
        echo "Restoring $previous" >&2
        switch_release "$previous"
    else
        if [[ -L "$current" ]]; then unlink "$current"; fi
        if pm2 describe "$app" >/dev/null 2>&1; then pm2 delete "$app"; fi
    fi
    exit 1
fi

# Retain the active release and its immediate rollback target.
for directory in "$root"/releases/*; do
    [[ "$directory" != "$release" && "$directory" != "$previous" ]] || continue
    [[ -d "$directory" && ! -L "$directory" && -f "$directory/activate.sh" ]] || continue
    [[ ${directory##*/} =~ ^[0-9]+-[0-9]+$ ]] || continue
    rm -rf -- "$directory"
done
