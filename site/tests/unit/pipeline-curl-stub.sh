#!/usr/bin/env bash
# Stand-in for curl in tests/unit/pipeline-live-check*.test.ts (step "Check the live site" of the
# deploy job). It never opens a network connection. pipeline-live-check.ts copies it as "curl" into
# a temporary directory at the front of PATH, next to a fake "sleep".
#
# - Every call is appended to $STUB_LOG: "curl", then the arguments, separated by tabs.
#   A refused call adds a second line "refused<TAB>reason".
# - The answers come from three plan files in $STUB_PLANS: "healthz" for <origin>/healthz,
#   "root" for <origin>/ and "version" for <origin>/version.txt. Line n answers the n-th call
#   of that URL; after the last line the last line repeats. A line is one of
#     ok [<BODY>] [NAME=VALUE ...]          HTTP 200 with these extra response headers
#     http CODE [<BODY>] [NAME=VALUE ...]   HTTP status CODE; with --fail and CODE >= 400: exit 22
#     exit CODE                             transport error, e.g. 60 (certificate), 28 (timeout)
#   Headers go to --dump-header like curl writes them: status line, headers, CRLF endings.
#   The body of a status < 400 is, in this order: the file "$STUB_PLANS/BODY" named by a
#   token <BODY> in the line (raw bytes, for one answer), the file "$STUB_PLANS/<plan>.body"
#   (raw bytes, for every answer of that plan), the default ("ok", a small HTML page, empty
#   for version). An empty body still creates or truncates the --output file, like curl 8.
# - Supported: --fail, --silent, --show-error, --max-time N, --output FILE, --dump-header FILE,
#   --write-out '%{http_code}' and the single short forms -f -s -S -m -o -D -w. Like curl,
#   the write-out goes to stdout after the body, also on errors (000 without an HTTP
#   response, the status with --fail and exit 22). Options that switch off or bend TLS
#   verification, an environment that swaps the CA store and a curlrc are refused with exit
#   64, as is anything else, so a changed step cannot pass unnoticed.
set -u

(
  IFS=$'\t'
  printf 'curl\t%s\n' "$*"
) >>"$STUB_LOG"

refuse() {
  printf 'refused\t%s\n' "$1" >>"$STUB_LOG"
  echo "curl stub: $1" >&2
  exit 64
}

for name in CURL_CA_BUNDLE SSL_CERT_FILE SSL_CERT_DIR CURL_HOME; do
  if [[ -n "${!name:-}" ]]; then refuse "environment variable $name is set"; fi
done
for rc in "${HOME:-}/.curlrc" "${XDG_CONFIG_HOME:-${HOME:-}/.config}/.curlrc"; do
  if [[ -e "$rc" ]]; then refuse "a curlrc exists: $rc"; fi
done

fail=0 silent=0 show_error=0 max_time="" output="" headers="" write_out="" url=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    -k | --insecure | --proxy-insecure | --doh-insecure | --cacert | --capath | --proxy-cacert | \
      --proxy-capath | --ca-native | --ssl-no-revoke | --ssl-revoke-best-effort | -K | --config)
      refuse "option $1 bends TLS verification or the configuration"
      ;;
    -f | --fail) fail=1 ;;
    -s | --silent) silent=1 ;;
    -S | --show-error) show_error=1 ;;
    -m | --max-time | -o | --output | -D | --dump-header | -w | --write-out)
      if [[ $# -lt 2 ]]; then refuse "option $1 without a value"; fi
      case "$1" in
        -m | --max-time) max_time="$2" ;;
        -o | --output) output="$2" ;;
        -w | --write-out)
          if [[ "$2" != '%{http_code}' ]]; then refuse "unsupported write-out format $2"; fi
          write_out="$2"
          ;;
        *) headers="$2" ;;
      esac
      shift
      ;;
    -*) refuse "unsupported option $1" ;;
    *)
      if [[ -n "$url" ]]; then refuse "a second URL $1"; fi
      url="$1"
      ;;
  esac
  shift
done

if [[ -z "$url" ]]; then refuse "no URL"; fi
if [[ "$url" =~ ^https?://[^/]+/healthz$ ]]; then
  plan=healthz body='ok'
elif [[ "$url" =~ ^https?://[^/]+/$ ]]; then
  plan=root body='<!doctype html><title>Start</title>'
elif [[ "$url" =~ ^https?://[^/]+/version\.txt$ ]]; then
  plan=version body=''
else
  refuse "unexpected URL $url"
fi
body_file="$STUB_PLANS/$plan.body"
host=${url#*://}
host=${host%%/*}

count_file="$STUB_PLANS/$plan.count"
count=$(($(cat "$count_file" 2>/dev/null || echo 0) + 1))
echo "$count" >"$count_file"
mapfile -t lines <"$STUB_PLANS/$plan"
if [[ ${#lines[@]} -eq 0 ]]; then refuse "empty plan $plan"; fi
index=$((count <= ${#lines[@]} ? count - 1 : ${#lines[@]} - 1))
read -r -a answer <<<"${lines[$index]}"

status=000
# Writes the --write-out value, if requested, like curl at the end of every transfer.
write_out() {
  if [[ -n "$write_out" ]]; then printf '%s' "$status"; fi
}

error() {
  if [[ $silent -eq 0 || $show_error -eq 1 ]]; then echo "curl: ($1) $2" >&2; fi
  write_out
  exit "$1"
}

case "${answer[0]}" in
  exit)
    code=${answer[1]}
    case "$code" in
      6) error 6 "Could not resolve host: $host" ;;
      7) error 7 "Failed to connect to $host port 443 after 3 ms: Couldn't connect to server" ;;
      28) error 28 "Operation timed out after ${max_time:-0}000 milliseconds with 0 bytes received" ;;
      35) error 35 "OpenSSL SSL_connect: SSL_ERROR_SYSCALL in connection to $host:443" ;;
      60) error 60 "SSL certificate problem: unable to get local issuer certificate" ;;
      *) error "$code" "stub transport error $code" ;;
    esac
    ;;
  ok) status=200 extra=("${answer[@]:1}") ;;
  http) status=${answer[1]} extra=("${answer[@]:2}") ;;
  *) refuse "unknown plan line: ${lines[$index]}" ;;
esac
if [[ ${#extra[@]} -gt 0 && "${extra[0]}" == '<'* ]]; then
  if [[ ! "${extra[0]}" =~ ^\<([a-z][a-z0-9-]*)\>$ ]]; then refuse "malformed body token ${extra[0]}"; fi
  body_file="$STUB_PLANS/${BASH_REMATCH[1]}"
  if [[ ! -e "$body_file" ]]; then refuse "missing body file ${BASH_REMATCH[1]}"; fi
  extra=("${extra[@]:1}")
fi
for header in "${extra[@]}"; do
  if [[ "$header" != ?*=* ]]; then refuse "malformed header $header in plan line: ${lines[$index]}"; fi
done

if [[ -n "$headers" ]]; then
  {
    printf 'HTTP/2 %s\r\n' "$status"
    printf 'content-type: text/html\r\n'
    for header in "${extra[@]}"; do printf '%s: %s\r\n' "${header%%=*}" "${header#*=}"; done
    printf '\r\n'
  } >"$headers"
fi
if [[ $fail -eq 1 && $status -ge 400 ]]; then
  error 22 "The requested URL returned error: $status"
fi
if [[ $status -ge 400 ]]; then body="error $status" body_file=""; fi
if [[ -n "$body_file" && -e "$body_file" ]]; then
  if [[ -n "$output" ]]; then cat "$body_file" >"$output"; else cat "$body_file"; fi
elif [[ -n "$output" ]]; then
  printf '%s' "$body" >"$output"
else
  printf '%s' "$body"
fi
write_out
exit 0
