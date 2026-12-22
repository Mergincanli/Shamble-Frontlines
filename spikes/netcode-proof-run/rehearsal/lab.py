#!/usr/bin/env python3
"""The rehearsal's small helper: what this container lacks (no iproute2, no ping, no systemd, no netem). rehearse.sh
calls it.

  lab.py machine <name> <root> <boot seconds ago> <pid file>   a machine: its own namespaces, then PID 1 in <root>
  lab.py link <pid> <router end> <machine ip> <router ip>      a cable: eth0 in the machine, /32 as on Hetzner
  lab.py up <device>                                           a device of this network namespace, up
  lab.py ip -4 -o addr show dev eth0 scope global              stands in for ip: the machine's real address
  lab.py ping -c N -W S <host>                                 stands in for Linux ping: real ICMP echoes
  lab.py winping <args>                                        stands in for Windows' ping.exe: real ICMP echoes
  lab.py cloudinit <yaml>                                      a yaml's write_files written, its bootcmd run (as root)
  lab.py swap <file> <from> <to>                               one text for another; it must be there exactly once
  lab.py swap-body <file> <line's end> <last line> <to>        the lines between two lines, for others
  lab.py s14 messages|server|client|bursts|...                 stands in for S14's probe.py (this kernel has no netem)
"""
import ctypes
import fcntl
import os
import select
import signal
import socket
import struct
import sys
import time

LIBC = ctypes.CDLL(None, use_errno=True)
NEWNS, NEWUTS, NEWIPC, NEWPID, NEWNET, NEWTIME = 0x20000, 0x4000000, 0x8000000, 0x20000000, 0x40000000, 0x80
MS_BIND, MS_REC, MS_PRIVATE = 4096, 16384, 1 << 18


def check(result, what):
    if result != 0:
        e = ctypes.get_errno()
        raise OSError(e, f"{what}: {os.strerror(e)}")


def mount(src, dst, kind=None, flags=0, data=None):
    enc = lambda s: s.encode() if s is not None else None
    check(LIBC.mount(enc(src), enc(dst), enc(kind), flags, enc(data)), f"mount {dst}")


def machine(name, root, ago, pid_file):
    """The kernel itself gives the machine a fresh boot time: /proc/stat's btime, /proc/uptime and uptime agree."""
    check(LIBC.unshare(NEWNS | NEWUTS | NEWIPC | NEWPID | NEWNET | NEWTIME), "unshare")
    up = float(open("/proc/uptime").read().split()[0])
    with open("/proc/self/timens_offsets", "w") as f:
        f.write(f"boottime {int(ago) - int(up)} 0\n")
    ready, done = os.pipe()
    child = os.fork()
    if child:
        os.close(done)
        if os.read(ready, 1) != b"1":
            sys.exit(f"{name} was not made")
        with open(pid_file, "w") as f:
            f.write(f"{child}\n")
        os.waitpid(child, 0)
        return
    LIBC.prctl(1, signal.SIGKILL)
    socket.sethostname(name)
    mount("none", "/", None, MS_REC | MS_PRIVATE)
    mount("/dev", f"{root}/dev", None, MS_BIND | MS_REC)
    mount("proc", f"{root}/proc", "proc")
    mount("sysfs", f"{root}/sys", "sysfs")
    for d in ("dev/shm", "run", "tmp"):
        mount("tmpfs", f"{root}/{d}", "tmpfs", 0, "mode=1777" if d != "run" else "mode=0755")
    # The kernel's workqueue mask belongs to the whole container: npt-ctl cpus writes the machine's own copy of it.
    mask = "/sys/devices/virtual/workqueue/cpumask"
    if os.path.exists(mask):
        with open(f"{root}/run/wq-cpumask", "w") as f:
            f.write(open(mask).read())
        mount(f"{root}/run/wq-cpumask", f"{root}{mask}", None, MS_BIND)
    os.chroot(root)
    os.chdir("/")
    null = os.open("/dev/null", os.O_RDWR)
    for fd in (0, 1, 2):
        os.dup2(null, fd)
    os.setsid()
    os.write(done, b"1")
    os.close(done)
    while True:  # PID 1: reap what the machine's detached blocks leave behind
        try:
            os.wait()
        except ChildProcessError:
            time.sleep(0.2)


# ---- a few rtnetlink messages (no iproute2 here) ----

def attr(kind, data):
    n = 4 + len(data)
    return struct.pack("HH", n, kind) + data + b"\0" * (-n % 4)


def netlink(kind, flags, body):
    with socket.socket(socket.AF_NETLINK, socket.SOCK_RAW, 0) as s:
        s.bind((0, 0))
        s.send(struct.pack("IHHII", 16 + len(body), kind, flags | 5, 1, 0) + body)
        reply = s.recv(65536)
        err = struct.unpack_from("i", reply, 16)[0]
        if err:
            raise OSError(-err, f"netlink {kind}: {os.strerror(-err)}")


def up(dev):
    netlink(16, 0, struct.pack("BxHiII", 0, 0, socket.if_nametoindex(dev), 1, 1))


def address(dev, ip):
    a = socket.inet_aton(ip)
    i = socket.if_nametoindex(dev)
    netlink(20, 0x600, struct.pack("BBBBi", 2, 32, 0, 0, i) + attr(1, a) + attr(2, a))


def route(dst, dev, via=None):
    """dst None is the default route; without via the host is on the link."""
    i = socket.if_nametoindex(dev)
    body = struct.pack("BBBBBBBBI", 2, 32 if dst else 0, 0, 0, 254, 4, 0 if via else 253, 1, 0)
    if dst:
        body += attr(1, socket.inet_aton(dst))
    if via:
        body += attr(5, socket.inet_aton(via))
    netlink(24, 0x600, body + attr(4, struct.pack("i", i)))


def link(pid, end, machine_ip, router_ip):
    peer = struct.pack("BxHiII", 0, 0, 0, 0, 0) + attr(3, b"eth0\0") + attr(19, struct.pack("I", int(pid)))
    info = attr(1, b"veth\0") + attr(2, attr(1, peer))
    netlink(16, 0x600, struct.pack("BxHiII", 0, 0, 0, 0, 0) + attr(3, end.encode() + b"\0") + attr(18, info))
    address(end, router_ip)
    up(end)
    route(machine_ip, end)
    if os.fork() == 0:
        fd = os.open(f"/proc/{pid}/ns/net", os.O_RDONLY)
        check(LIBC.setns(fd, NEWNET), "setns")
        up("lo")
        address("eth0", machine_ip)
        up("eth0")
        route(router_ip, "eth0")
        route(None, "eth0", router_ip)
        os._exit(0)
    if os.wait()[1]:
        sys.exit("the machine's end of the cable failed")


def ip_tool(args):
    if args != ["-4", "-o", "addr", "show", "dev", "eth0", "scope", "global"]:
        sys.exit(f"this stand-in for ip knows one call only, not: {' '.join(args)}")
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        a = socket.inet_ntoa(fcntl.ioctl(s, 0x8915, struct.pack("256s", b"eth0"))[20:24])
    print(f"2: eth0    inet {a}/32 scope global eth0\\       valid_lft forever preferred_lft forever")


# ---- ping: real echoes over an unprivileged ICMP socket ----

def echo(host, seq, wait):
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_ICMP) as s:
        t = time.monotonic()
        head = struct.pack("!BBHHH", 8, 0, 0, 0, seq)
        s.sendto(head + b"abcdefghijklmnopqrstuvwabcdefghi", (host, 0))
        while (left := t + wait - time.monotonic()) > 0:
            if select.select([s], [], [], left)[0]:
                data, _ = s.recvfrom(2048)
                if data[0] == 0 and struct.unpack_from("!H", data, 6)[0] == seq:
                    return (time.monotonic() - t) * 1000
    return None


def ping(args):
    count = int(args[args.index("-c") + 1])
    wait = float(args[args.index("-W") + 1])
    host = args[-1]
    print(f"PING {host} ({host}) 56(84) bytes of data.")
    got = []
    for n in range(1, count + 1):
        ms = echo(host, n, wait)
        if ms is not None:
            got.append(ms)
            print(f"64 bytes from {host}: icmp_seq={n} ttl=64 time={ms:.3f} ms")
        if n < count:
            time.sleep(max(0, 1 - (ms or 1000) / 1000))
    lost = round(100 * (count - len(got)) / count)
    print(f"\n--- {host} ping statistics ---")
    print(f"{count} packets transmitted, {len(got)} received, {lost}% packet loss, time {1000 * (count - 1)}ms")
    sys.exit(0 if got else 1)


def winping(args):
    count = int(args[args.index("-n") + 1]) if "-n" in args else 4
    wait = int(args[args.index("-w") + 1]) / 1000 if "-w" in args else 4
    host = [a for a in args if a.count(".") == 3][0]
    print(f"\r\nPinging {host} with 32 bytes of data:\r")
    got = []
    for n in range(1, count + 1):
        ms = echo(host, n, wait)
        if ms is None:
            print("Request timed out.\r")
        else:
            got.append(ms)
            t = "time<1ms" if ms < 1 else f"time={round(ms)}ms"
            print(f"Reply from {host}: bytes=32 {t} TTL=63\r")
        if n < count:
            time.sleep(max(0, 1 - (ms or 1000) / 1000))
    lost = count - len(got)
    print(f"\r\nPing statistics for {host}:\r")
    print(f"    Packets: Sent = {count}, Received = {len(got)}, Lost = {lost} ({100 * lost // count}% loss),\r")
    if got:
        lo, hi, avg = round(min(got)), round(max(got)), round(sum(got) / len(got))
        print("Approximate round trip times in milli-seconds:\r")
        print(f"    Minimum = {lo}ms, Maximum = {hi}ms, Average = {avg}ms\r")
    sys.exit(0 if got else 1)


# ---- the first boot ----

def cloudinit(path):
    """What cloud-init does with these parts of a user data file; the users and the first boot are rehearse.sh's."""
    import subprocess
    import yaml
    doc = yaml.safe_load(open(path, encoding="utf-8"))
    for f in doc["write_files"]:
        os.makedirs(os.path.dirname(f["path"]), exist_ok=True)
        with open(f["path"], "w", encoding="utf-8") as out:
            out.write(f["content"])
        os.chmod(f["path"], int(f["permissions"], 8))
    for c in doc["bootcmd"]:
        subprocess.run(["sh", "-c", c], check=True)


def swap(path, old, new):
    text = open(path, encoding="utf-8").read()
    if text.count(old) != 1:
        sys.exit(f"swap: {path} holds this {text.count(old)} times, not once: {old[:90]}")
    with open(path, "w", encoding="utf-8") as f:
        f.write(text.replace(old, new))


def swap_body(path, first, last, new):
    """The lines between the one line that ends with <first> and the next line that is <last>."""
    lines = open(path, encoding="utf-8").read().split("\n")
    at = [i for i, l in enumerate(lines) if l.endswith(first)]
    if len(at) != 1:
        sys.exit(f"swap: {path} has {len(at)} lines ending in {first}")
    end = lines.index(last, at[0])
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines[: at[0] + 1] + new.split("\n") + lines[end:]))


# ---- S14's data (ops/tests/s14.test.mjs's own fixture formulas) ----

GAP, BASE, STALLS = 33_333_333, 50_050_000, (100, 400, 700, 1000, 1300, 1600)


def s14(args):
    import json
    import subprocess
    real = "/opt/npt/clone/spikes/netcode-proof/ops/runs/s14/probe.py"
    if args[0] in ("messages", "schedule"):
        sys.exit(subprocess.run(["/usr/bin/python3", "-I", real, args[0]]).returncode)
    n, late, bursts = 28500, 100_000, [[(600 + 10 * k) * 10**9, 10**9] for k in range(34)]
    if args[0] == "bursts":
        print(json.dumps({"schedule": bursts, "actual": bursts, "tc_call_ns": []}))
    elif args[0] == "client":
        first = 10**12
        print(f"START {first}", flush=True)
        print(json.dumps({"role": "client", "messages": n, "first_due_ns": first, "period_ns": GAP, "cc_client": "cubic",
                          "cc_errors": [], "send_late_ns": [late] * n,
                          "tcp_info_client": {"rto_us": 300000, "rtt_us": 100100, "rttvar_us": 500, "snd_cwnd": 10,
                                              "total_retrans": 50, "total_retrans_steady": 30}}))
    elif args[0] == "server":
        sent = [k * GAP + late for k in range(n)]
        delay = [BASE] * n
        for k in STALLS:
            delay[k] = BASE + 133_400_000
        for start, length in bursts:
            back = start + length
            k0 = next(k for k in range(n) if sent[k] >= back)
            for k in range(n):
                if start <= sent[k] and (k <= k0 or sent[k] < back + 11 * 10**8):
                    delay[k] = max(BASE, back + 11 * 10**8 - sent[k])
        print(json.dumps({"role": "server", "messages": n, "delivered": n, "cc_server": "cubic", "cc_errors": [],
                          "sent_ns": [10**12 + t for t in sent], "delay_ns": delay}))


if __name__ == "__main__":
    verb, rest = sys.argv[1], sys.argv[2:]
    table = {"machine": machine, "link": link, "up": up, "cloudinit": cloudinit, "swap": swap,
             "swap-body": swap_body}
    if verb in table:
        table[verb](*rest)
    elif verb in ("ip", "ping", "winping", "s14"):
        {"ip": ip_tool, "ping": ping, "winping": winping, "s14": s14}[verb](rest)
    else:
        sys.exit(__doc__)
