#!/usr/bin/env bash
# Stand-in for gh in tests/unit/pipeline-cleanup.test.ts (step "Prune" of the cleanup job). It
# never opens a network connection. The test copies it as "gh" into a temporary directory at
# the front of PATH, next to a fake "timeout" and a fake "sleep".
#
# - Every call is appended to $STUB_LOG: "gh", then the arguments, separated by tabs. A refused
#   call adds a second line "refused<TAB>reason".
# - Only three calls are known, everything else is refused with exit 64:
#     gh api users/<owner> --jq .type          plan "owner"
#     gh api --paginate <path>                 plan "list"
#     gh api --method DELETE <path>            plan "delete"
# - Line n of the plan file $STUB_PLANS/<plan> answers the n-th call of that plan; after the
#   last line the last line repeats. A line is one of
#     ok                    exit 0, no output (DELETE answers 204 without a body)
#     ok FILE               exit 0, the raw bytes of $STUB_PLANS/FILE on stdout
#     text VALUE            exit 0, VALUE and a newline on stdout (what --jq prints)
#     fail CODE MESSAGE     "gh: MESSAGE" on stderr, exit CODE (gh: "Forbidden (HTTP 403)")
set -u

(
  IFS=$'\t'
  printf 'gh\t%s\n' "$*"
) >>"$STUB_LOG"

refuse() {
  printf 'refused\t%s\n' "$1" >>"$STUB_LOG"
  echo "gh stub: $1" >&2
  exit 64
}

answer() {
  local plan="$STUB_PLANS/$1" counter="$STUB_PLANS/$1.count" n=0 line
  [[ -f "$plan" ]] || refuse "no plan $1"
  [[ -f "$counter" ]] && n=$(<"$counter")
  n=$((n + 1))
  echo "$n" >"$counter"
  mapfile -t lines <"$plan"
  if [[ ${#lines[@]} -eq 0 ]]; then refuse "empty plan $1"; fi
  if [[ $n -le ${#lines[@]} ]]; then line="${lines[n - 1]}"; else line="${lines[-1]}"; fi
  case "$line" in
    ok) exit 0 ;;
    "ok "*)
      cat "$STUB_PLANS/${line#ok }"
      exit 0
      ;;
    "text "*)
      printf '%s\n' "${line#text }"
      exit 0
      ;;
    "fail "*)
      read -r code message <<<"${line#fail }"
      echo "gh: $message" >&2
      exit "$code"
      ;;
    *) refuse "unknown plan line: $line" ;;
  esac
}

if [[ "${1:-}" != api ]]; then refuse "not gh api"; fi
shift
if [[ -z "${GH_TOKEN:-}" ]]; then refuse "GH_TOKEN is not set"; fi
if [[ $# -eq 3 && "$1" == users/* && "$2" == --jq && "$3" == .type ]]; then answer owner; fi
if [[ $# -eq 2 && "$1" == --paginate ]]; then answer list; fi
if [[ $# -eq 3 && "$1" == --method && "$2" == DELETE ]]; then answer delete; fi
refuse "unexpected call: api $*"
