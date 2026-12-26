#!/usr/bin/env bash
# Stand-in for docker in tests/unit/pipeline-publish.test.ts (push step of the publish job).
# It never talks to a Docker daemon or a registry. pipeline-publish.test.ts copies it as "docker"
# into a temporary directory at the front of PATH.
#
# - Every call is appended to $STUB_LOG: one line per call, arguments separated by tabs.
# - $STUB_FAIL makes calls fail (exit 1): a subcommand ("push") fails every call of it, a
#   whole call with arguments separated by spaces ("push ghcr.io/x:latest") only that one.
# - load, tag, push: succeed.
# - inspect --format TEMPLATE IMAGE: answers from $STUB_DIGESTS (a file with one RepoDigests
#   entry per line) for the two templates below, followed by a newline like docker.
# Anything else fails loudly with exit code 64, so a changed step cannot pass unnoticed.
set -u

(
  IFS=$'\t'
  printf '%s\n' "$*"
) >>"$STUB_LOG"

cmd=${1:-}
if [[ -n "${STUB_FAIL:-}" && ("$STUB_FAIL" == "$cmd" || "$STUB_FAIL" == "$*") ]]; then
  echo "docker stub: $* failed (STUB_FAIL)" >&2
  exit 1
fi

case "$cmd" in
  load | tag | push)
    exit 0
    ;;
  inspect)
    if [[ $# -ne 4 || ("$2" != --format && "$2" != -f) ]]; then
      echo "docker stub: unsupported inspect call: $*" >&2
      exit 64
    fi
    mapfile -t digests <"$STUB_DIGESTS"
    case "$3" in
      '{{range .RepoDigests}}{{println .}}{{end}}')
        for d in "${digests[@]}"; do printf '%s\n' "$d"; done
        printf '\n'
        ;;
      '{{index .RepoDigests 0}}')
        if [[ ${#digests[@]} -eq 0 ]]; then
          echo 'template: :1:2: executing "" at <index .RepoDigests 0>: error calling index: index out of range: 0' >&2
          exit 1
        fi
        printf '%s\n' "${digests[0]}"
        ;;
      *)
        echo "docker stub: unsupported template: $3" >&2
        exit 64
        ;;
    esac
    ;;
  *)
    echo "docker stub: unexpected call: $*" >&2
    exit 64
    ;;
esac
