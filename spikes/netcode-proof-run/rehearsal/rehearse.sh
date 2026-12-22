#!/bin/bash
# The rehearsal of r1-run.ps1's rows 3 to 25, for free, in one Linux container (root, no internet). Run it as
#   unshare -m bash rehearse.sh <work folder> [--script <r1-run.ps1>] [--cases <a,b,...>] [--full] [--boot <s> <s>]
# RS and LG are two machines made here: each a chroot on an overlay of this container's root, in its own mount, pid,
# net, uts, ipc and time namespaces, with a real sshd on port 22 and the frozen first boot. This side is the laptop
# and the router between them, with both Hetzner firewalls. rehearse.ps1 then runs the script's own run loop.
# One set of machines runs one group of cases in order, each case a new start of the script. Without --cases all five
# groups run one after the other (about 75 minutes) and the ruling's six checks (R94) are put together:
#   on-time                         checks 1, 2 and 3; on the same machines then check 4's
#     ,rerun,rerun-before,rerun-after   19 #2: a second start after a cut collect; 19 #2 plain, lost before, lost after
#   lost-before                     check 4: every retried call lost once before RS ran it
#   lost-after                      check 4: every retried call lost once after RS ran it
#   rs-away                         check 5; then, not one of the six, a stop at row 14 for the short path's rows
#   no-key,other-host-key,lg-down   check 6
# --cases assemble only puts them together again: a case that ran on another script only is taken from there, and each
# line names its script. answers.json has this script's own keys. Result: <work folder>/result.txt and answers.json.
# Everything is made in the work folder at run time (keys too); the container's own files stay as they are. Each
# machine ends with the one process this script started for it, by its pid. --boot: RS and LG booted this long ago.
set -euo pipefail
umask 022
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../../.." && pwd)
SPIKE=spikes/netcode-proof
OPS=$REPO/$SPIKE/ops
KIT=/opt/rehearsal                                  # inside a machine: lab.py, the binaries, the laptop's public key
RS=192.0.2.10 LG=198.51.100.20 HOME_IP=203.0.113.7  # documentation addresses (RFC 5737), as the walks have them
SSHD='env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin /usr/sbin/sshd'
GROUPS_ALL='on-time,rerun,rerun-before,rerun-after lost-before lost-after rs-away no-key,other-host-key,lg-down'

# ---- inside a machine: its first boot -------------------------------------------------------------------------------
stub() { mkdir -p "$(dirname "$1")"; printf '#!/bin/bash\n%s\n' "$2" > "$1"; chmod 0755 "$1"; }
first_boot() {
  local role=$1 full=$2 yaml=$OPS/cloud-init/$1.yaml fb=/usr/local/sbin/npt-firstboot lab="python3 $KIT/lab.py" u
  local r=/opt/npt/clone/$SPIKE/ops/runs/r1.sh
  # What this container lacks, at the real paths (the wrappers run with a fixed PATH).
  stub /usr/sbin/ip 'case "$1 ${2:-}" in "netns exec") shift 3; exec "$@" ;; "-4 -o") exec python3 '"$KIT"'/lab.py ip "$@" ;; esac'
  stub /usr/bin/ping 'exec python3 '"$KIT"'/lab.py ping "$@"'
  for u in /usr/sbin/tc /usr/sbin/modprobe /usr/bin/dig /usr/bin/tcpdump; do stub "$u" 'exit 0'; done
  stub /usr/bin/systemd-run 'while [[ ${1:-} = --* ]]; do shift; done; exec "$@"'
  stub /usr/bin/systemctl '[ "$1" != --no-pager ] || shift
case "$1 ${2:-}" in
  "reload ssh.service") kill -HUP "$(cat /run/sshd.pid)" ;;
  "set-property --runtime")
    for p in /proc/[0-9]*; do
      p=${p#/proc/}
      if [ "$3" = init.scope ]; then [ "$p" = 1 ] || continue; else [ "$p" != 1 ] || continue; fi
      taskset -apc "${4#AllowedCPUs=}" "$p" > /dev/null 2>&1 || true
    done
    printf "%s\n" "${4#AllowedCPUs=}" > "/run/allowed.$3" ;;
  "show -P") cat "/run/allowed.$4" ;;
  disable*|enable*|daemon-reload*) ;;
  *) echo "the stand-in for systemctl does not know: $*" >&2; exit 1 ;;
esac'
  hostname > /etc/hostname
  printf '127.0.0.1 localhost\n127.0.1.1 %s\n' "$(hostname)" > /etc/hosts
  printf 'nameserver 127.0.0.53\n' > /etc/resolv.conf
  echo '0 2147483647' > /proc/sys/net/ipv4/ping_group_range
  # cloud-init's part: the ruleset, the files, the users, the login key, the user data.
  $lab cloudinit "$yaml"
  while read -r u; do [ -z "$u" ] || useradd $u; done << EOF
-u 2000 -m -s /bin/bash npt
-u 2003 -m -s /usr/sbin/nologin npt-build
$([ "$role" = lg ] || printf '%s\n' '-u 2001 -M -s /usr/sbin/nologin npt-room' '-u 2002 -M -s /usr/sbin/nologin npt-host' '-r -M -s /usr/sbin/nologin tcpdump')
$([ "$role" = rs ] || printf '%s\n' '-u 2004 -m -d /var/lib/npt-load -s /bin/sh npt-load')
EOF
  install -d -o npt -g npt -m 0700 /home/npt/.ssh
  install -o npt -g npt -m 0600 "$KIT/laptop.pub" /home/npt/.ssh/authorized_keys
  install -D -m 0600 "$yaml" /var/lib/cloud/instance/user-data.txt
  rm -f /etc/ssh/ssh_host_*
  ssh-keygen -q -t ed25519 -N '' -f /etc/ssh/ssh_host_ed25519_key
  # The frozen first boot, with its two internet parts swapped: the clone comes from this repository at the same
  # commit, and the build is the binaries built here (the page's dist cannot be built here: a placeholder).
  $lab swap $fb "git -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=60 -C /opt/npt/clone fetch -q --depth 1 \"\$REPO\" \"\$COMMIT\"" \
    "git -c safe.directory=* -C $REPO archive \"\$COMMIT\" $SPIKE | tar -C /opt/npt/clone -xf -"
  $lab swap $fb 'git -C /opt/npt/clone checkout -q --detach FETCH_HEAD' 'cat /etc/npt/commit > /opt/npt/clone/.git/HEAD'
  $lab swap-body $fb "<<'BUILD' >> \"\$B/build.log\" 2>&1" BUILD 'cd "$HOME"
git init -q clone
cat /etc/npt/commit > clone/.git/HEAD
mkdir -p clone/spikes/netcode-proof/web/dist clone/spikes/netcode-proof/target-bites
cp -r '"$KIT"'/release clone/spikes/netcode-proof/target
mv clone/spikes/netcode-proof/target clone/spikes/netcode-proof/t
mkdir clone/spikes/netcode-proof/target
mv clone/spikes/netcode-proof/t clone/spikes/netcode-proof/target/release
cp -r '"$KIT"'/release-bites clone/spikes/netcode-proof/target-bites/release
echo placeholder > clone/spikes/netcode-proof/web/dist/index.html'
  $fb
  mkdir -p /run/sshd
  $SSHD
  [ "$role" = rs ] || return 0
  # Typed: the dist's checksums (bring-up's dist_check compares them with the expected list).
  cp /opt/npt/clone/$SPIKE/ops/runs/r1-dist.sha256 /var/lib/npt/bringup/dist.sha256
  # S14's probe: data by s14.test.mjs's own formulas (no netem in this kernel).
  printf 'import runpy, sys\nsys.argv = ["lab.py", "s14", *sys.argv[1:]]\nrunpy.run_path("%s/lab.py", run_name="__main__")\n' "$KIT" > "$KIT/s14.py"
  $lab swap /usr/local/sbin/npt-s14 'readonly PROBE=/opt/npt/clone/spikes/netcode-proof/ops/runs/s14/probe.py' "readonly PROBE=$KIT/s14.py"
  # RS's own count of r1.sh's starts: r1.sh itself writes one line per start, in one added line (check 4).
  install -o npt -g npt -m 0644 /dev/null /var/lib/npt/r1-starts.log
  $lab swap "$r" '[ "$(id -un)" = npt ] || die "run as npt"' '[ "$(id -un)" = npt ] || die "run as npt"
printf "%s %s\n" "$(date -u +%H:%M:%S)" "$*" >> /var/lib/npt/r1-starts.log'
  [ "$full" = no ] || return 0
  # The short pass: r1.sh's lengths only.
  while IFS='|' read -r a b; do $lab swap "$r" "$a" "$b"; done < "$KIT/lengths"
}

# ---- inside a machine: what a case does to it ------------------------------------------------------------------------
sshd_stop() { kill "$(cat /run/sshd.pid)"; while [ -e /run/sshd.pid ]; do sleep 0.05; done; }
host_key() {
  local k=/etc/ssh/ssh_host_ed25519_key
  if [ "$1" = other ]; then
    mv $k $k.kept; mv $k.pub $k.pub.kept
    ssh-keygen -q -t ed25519 -N '' -f $k
  else mv $k.kept $k; mv $k.pub.kept $k.pub; fi
  sshd_stop
  $SSHD
}
# A real collect, started as row 19's send starts it and ended by its own process group once the judge writes: the state
# a dead collect leaves (R94's check 4, 19 #2). The results of the pass before are left alone, but for collect's own.
cut_collect() {
  local o=/var/lib/npt/results p i
  rm -f $o/run-collect.out $o/run-collect-2.out $o/r1.tar.gz $o/r1/collect/*
  rmdir $o/r1/collect
  install -o npt -g npt -m 0644 /dev/null $o/run-collect.out
  setsid setpriv --reuid npt --regid npt --init-groups env -i HOME=/home/npt PATH=/usr/bin:/bin \
    bash /opt/npt/clone/$SPIKE/ops/runs/r1.sh collect < /dev/null > $o/run-collect.out 2>&1 &
  p=$!
  for i in $(seq 1 2000); do [ ! -e $o/r1/collect/judge.txt ] || break; sleep 0.005; done
  kill -KILL -- "-$p"
  wait "$p" 2> /dev/null || true
  [ -e $o/r1/collect/judge.txt ] && [ ! -e $o/r1/collect/tarball.sha256 ] && ! pgrep -u npt -f 'r1[.]sh' > /dev/null
}
inside() {
  case $1 in
    sshd-stop) sshd_stop ;;
    sshd-away) sshd_stop; { sleep "$2"; $SSHD; } < /dev/null > /dev/null 2>&1 & ;;
    host-key) host_key "$2" ;;
    cut-load) { sleep "$2"; kill -KILL "$(pgrep -x npt-load)"; } < /dev/null > /dev/null 2>&1 & ;;
    cut-collect) cut_collect ;;
    starts) cat /var/lib/npt/r1-starts.log ;;
    attempts) for a in /var/lib/npt/results/r1/*/attempts; do printf '%s %s\n' "$(basename "$(dirname "$a")")" "$(wc -l < "$a")"; done ;;
    *) echo "inside: $1?" >&2; exit 2 ;;
  esac
}
case ${1:-} in
  first-boot) first_boot "$2" "$3"; exit 0 ;;
  inside) shift; inside "$@"; exit 0 ;;
esac

# ---- this side ------------------------------------------------------------------------------------------------------
[ "$(id -u)" = 0 ] && [ "$#" -ge 1 ] || { sed -n '2,19p' "$0" >&2; exit 2; }
W=$(mkdir -p "$1" && cd "$1" && pwd)
shift
FULL=no SCRIPT=$REPO/spikes/netcode-proof-run/r1-run.ps1 CASES='' RS_AGO=600 LG_AGO=480
while [ "$#" -gt 0 ]; do
  case $1 in
    --full) FULL=yes ;;
    --script) SCRIPT=$2; shift ;;
    --cases) CASES=$2; shift ;;
    --boot) RS_AGO=$2 LG_AGO=$3; shift 2 ;;
    *) echo "unknown: $1" >&2; exit 2 ;;
  esac
  shift
done
DONE=$W/done-$(sha256sum "$SCRIPT" | cut -c1-12)
mkdir -p "$DONE"
laptop() { # laptop <case> <seconds at most>: one start of the script, or the assembly
  env -i HOME="${RUN:-$DONE}/laptop/home" PATH=/usr/bin:/bin POWERSHELL_TELEMETRY_OPTOUT=1 DOTNET_CLI_TELEMETRY_OPTOUT=1 TERM=dumb \
    timeout -k 10 "$2" "$(command -v pwsh)" -NoProfile -NonInteractive -File "$HERE/rehearse.ps1" -Case "$1" -Done "$DONE" \
    -Work "${RUN:-none}" -Repo "$REPO" -RS "$RS" -LG "$LG" -Full "$FULL" -Node "$(command -v node)"
}
if [ "$CASES" = assemble ]; then
  mkdir -p "$DONE/laptop/home"
  laptop assemble 300
  cp "$DONE/result.txt" "$DONE/answers.json" "$W/"
  exit 0
fi
if [ "${REHEARSAL_NET:-}" != own ]; then
  # The real programs, once: built offline from this worktree's sources into the work folder (npt-load is npt-bots').
  build() {
    cargo build --locked --offline --release --manifest-path "$REPO/$SPIKE/Cargo.toml" "$@" >> "$W/build.log" 2>&1 \
      || { tail -n 20 "$W/build.log" >&2; exit 1; }
  }
  [ -x "$W/target/release/npt-host" ] || build -p npt-server -p npt-super -p npt-judge -p npt-bots -p npt-host --target-dir "$W/target"
  [ -x "$W/target-bites/release/npt-server" ] || build -p npt-server --features bites --target-dir "$W/target-bites"
fi
more=()
[ "$FULL" = no ] || more=(--full)
if [ -z "$CASES" ]; then
  for g in $GROUPS_ALL; do bash "$HERE/rehearse.sh" "$W" --script "$SCRIPT" --cases "$g" --boot "$RS_AGO" "$LG_AGO" "${more[@]}" || true; done
  exec bash "$HERE/rehearse.sh" "$W" --script "$SCRIPT" --cases assemble
fi
if [ "${REHEARSAL_NET:-}" != own ]; then
  exec unshare -n -- env REHEARSAL_NET=own bash "$HERE/rehearse.sh" "$W" --script "$SCRIPT" --cases "$CASES" --boot "$RS_AGO" "$LG_AGO" "${more[@]}"
fi
mount --make-rprivate /
LAB="python3 $HERE/lab.py"
PIDS=()
trap 'for p in "${PIDS[@]}"; do kill "$p" 2> /dev/null || true; done' EXIT
RUN=$W/run-$(date -u +%H%M%S)
mkdir -p "$RUN/laptop/home/npt-operator" "$RUN/laptop/clone/.gate/npt-run-ssh" "$RUN/laptop/clone/.gate/npt-run/spikes" "$RUN/m"
C=$RUN/laptop/clone
# A real folder, as on the day (a git worktree there): redact-check.mjs does nothing at all when it is run by a link.
cp -r "$REPO/$SPIKE" "$C/.gate/npt-run/$SPIKE"
# The run folder of the script given: the script, its data, its tools and the walks (which read ../../netcode-proof).
mkdir -p "$C/spikes/netcode-proof-run"
for d in r1-run.ps1 data tools tests; do cp -r "$(dirname "$SCRIPT")/$d" "$C/spikes/netcode-proof-run/$d"; done
cp -r "$REPO/$SPIKE" "$C/$SPIKE"
printf '%s\n%s\n' "$LG" "$RS" > "$RUN/laptop/home/npt-operator/vms.txt"
ssh-keygen -q -t ed25519 -N '' -C laptop -f "$C/.gate/npt-run-ssh/npt_r1"
printf '#!/bin/bash\nexec python3 %s/lab.py winping "$@"\n' "$HERE" > "$RUN/laptop/ping.exe"
# The two lost calls: ssh gives 255 and RS never ran the command, or RS ran it and its answer is lost.
printf '#!/bin/bash\necho "stand-in: this call is lost before RS runs it" >&2\nexit 255\n' > "$RUN/laptop/ssh-lost-before"
printf '#!/bin/bash\n/usr/bin/ssh "$@" > /dev/null\necho "stand-in: RS ran this call (exit $?); its answer is lost" >&2\nexit 255\n' > "$RUN/laptop/ssh-lost-after"
chmod 0755 "$RUN/laptop/ping.exe" "$RUN/laptop/ssh-lost-before" "$RUN/laptop/ssh-lost-after"

cat > "$RUN/lengths" << 'EOF'
PROBE_PACKETS=1000000 PROBE_WARMUP_S=10 PROBE_RATE=10000 PROBE_LEG_EXTRA_S=12|PROBE_PACKETS=60000 PROBE_WARMUP_S=2 PROBE_RATE=10000 PROBE_LEG_EXTRA_S=5
wt 1 $((PROBE_TOTAL_S + 60))|wt 1 $((PROBE_TOTAL_S + 15))
set=headers clients=48 warmup=1800 dur=300000|set=headers clients=48 warmup=900 dur=45000
set=calibrate clients=48 warmup=1800|set=calibrate clients=48 warmup=900
readonly CALIBRATE_S=300|readonly CALIBRATE_S=30
set=ds-selftest clients=48 warmup=1800 dur=420000 transport=ws profile=P2 mark=120|set=ds-selftest clients=48 warmup=1500 dur=100000 transport=ws profile=P2 mark=60
EOF

mount -t tmpfs -o size=6g tmpfs "$RUN/m"
within() { # within <pid> <this script's arguments>: this script, inside that machine
  local p=$1
  shift
  nsenter -t "$p" -m -p -n -u -i -T -r -w env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin HOME=/root bash "$HERE/rehearse.sh" "$@"
}
machine() {
  local role=$1 ip=$2 ago=$3 m=$RUN/m/$1 p
  mkdir -p "$m/up" "$m/wk" "$m/root"
  mount -t overlay overlay -o "lowerdir=/,upperdir=$m/up,workdir=$m/wk" "$m/root"
  mkdir -p "$m/root$KIT"
  cp "$HERE/lab.py" "$RUN/lengths" "$m/root$KIT/"
  cp "$C/.gate/npt-run-ssh/npt_r1.pub" "$m/root$KIT/laptop.pub"
  mkdir "$m/root$KIT/release" "$m/root$KIT/release-bites"
  for p in server super judge load bots host; do cp "$W/target/release/npt-$p" "$m/root$KIT/release/"; done
  cp "$W/target-bites/release/npt-server" "$m/root$KIT/release-bites/"
  $LAB machine "npt-$role" "$m/root" "$ago" "$m/pid" &
  PIDS+=("$!")
  until [ -s "$m/pid" ]; do kill -0 "${PIDS[-1]}"; sleep 0.1; done
  p=$(cat "$m/pid")
  $LAB link "$p" "to-$role" "$ip" "$HOME_IP"
  within "$p" first-boot "$role" "$FULL" > "$RUN/$role-first-boot.log" 2>&1 \
    || { tail -n 20 "$RUN/$role-first-boot.log" >&2; return 1; }
}

# The router and both Hetzner firewalls (ops/firewall/*.txt): inbound rules only, everything else to a machine dropped.
echo 1 > /proc/sys/net/ipv4/ip_forward
echo '0 2147483647' > /proc/sys/net/ipv4/ping_group_range
$LAB up lo
{
  printf 'table inet hetzner {\nchain to_machines {\ntype filter hook postrouting priority 0; policy accept;\n'
  echo 'ct state established,related accept'
  for role in rs lg; do
    while read -r way proto port sources; do
      [ "$way" = in ] || continue
      for s in $sources; do
        s=${s%/32} s=${s/<HOME_IPV4>/$HOME_IP} s=${s/<LG_IPV4>/$LG} s=${s/<RS_IPV4>/$RS}
        if [ "$proto" = icmp ]; then echo "oifname to-$role ip saddr $s icmp type echo-request accept"
        else echo "oifname to-$role ip saddr $s $proto dport $port accept"; fi
      done
    done < "$OPS/firewall/$role.txt"
    echo "oifname to-$role drop"
  done
  printf '}\n}\n'
} > "$RUN/hetzner.nft"
nft -f "$RUN/hetzner.nft"

# LG is made before RS on the day (R1.md); here the two boot times are given.
machine rs "$RS" "$RS_AGO"
machine lg "$LG" "$LG_AGO"

all=0
for c in ${CASES//,/ }; do
  status=0
  mkdir -p "$RUN/$c"
  laptop "$c" "$([ "$FULL" = yes ] && echo 9000 || echo 3600)" 2> "$RUN/$c/stderr.txt" || status=$?
  [ "$status" != 124 ] || printf 'HANG: case %s did not end in time; its last calls are in calls.jsonl\n' "$c" | tee -a "$RUN/$c/result.txt"
  printf 'case %s: exit %s: %s\n' "$c" "$status" "$RUN/$c"
  mkdir -p "$DONE/$c"
  for f in result.txt answers.json checks.txt calls.jsonl stderr.txt; do [ ! -e "$RUN/$c/$f" ] || cp "$RUN/$c/$f" "$DONE/$c/$f"; done
  [ "$status" = 0 ] || all=1
done
# Kept for reading: RS's results and logs.
rp=$(cat "$RUN/m/rs/pid")
tar -C "/proc/$rp/root/var/lib/npt" -czf "$RUN/rs-varlib.tar.gz" --exclude=dist --ignore-failed-read results state bringup rooms run s14 r1-starts.log 2> /dev/null || true
exit "$all"
