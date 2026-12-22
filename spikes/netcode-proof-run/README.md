# R1's run script: your steps

This is your procedure for the netcode test's first run (R1), in two days:
- **The preflight day**, any day before the run: about 3 minutes, with no machine. The script checks your laptop,
  walks the whole run on data it carries, and makes a sample file for you to send.
- **The run day**: about 18 minutes when you start, about 3 hours away, then about 8 minutes when you come back.

About 29 minutes of yours in all. Every figure is a rough guess: nothing has been timed.

## How to read this page
- **LG** is the load machine and **RS** the test server. Their kept addresses are called npt-lg and npt-rs in
  Hetzner.
- **L** and **S** are the clock times at which you click Create for LG and for RS. You write them down at step 9.
- `<your clone>` stands for the folder of your Shamble-Frontlines clone on this laptop: the one that holds the folder
  `.gate\npt-run`. In every command, type that folder in its place and keep the quotes around it.
- `<commit>` stands for the commit my preflight-day message names. That message also gives the script's SHA-256:
  its checksum, a long code that changes if one byte of the file changes.
- **The window** is the plain Windows PowerShell window: Start menu, "Windows PowerShell". Not "PowerShell 7", and not
  "Run as administrator".
- **Copy this into the window** comes before a grey box of commands. The window runs each line the moment it lands,
  so fill in the box first: copy it into Notepad, type your folder in place of `<your clone>` there, then copy it from
  Notepad, paste it into the window and press Enter.
- **The screen shows** comes before a grey box of the script's own words, exactly as it prints them. A word in angle
  brackets, such as `<path>`, stands for what the script puts there.
- `vms.txt` is the file that holds the two kept addresses, in your user folder under npt-operator, made on Stop B's
  day. The script only reads it; leave it as it is.
- **The chat** is this chat with me. "Tell me" means: type it into the chat.

## What you send, and what you never send
- **You send:** the one file a closing line names (the sample file on the preflight day, the results file on the run
  day) with the SHA-256 that line shows, and every failure the screen names, typed.
- **You never send:** the key's two files, `vms.txt`, your home address, any other file from your clone's `.gate`
  folder, a file's path as the screen shows it (it holds your Windows user name), or anything copied from red text in
  the window.

## The preflight day (about 3 minutes, no machine)

### Step 1. Get the script (about 1 minute)
Your clone is on main, which has no folder for the script yet. These two commands make the folder and download the
script into it from GitHub, at the commit READY names. Copy this into the window, with that commit in place of
`<commit>` too:
```powershell
Microsoft.PowerShell.Management\New-Item -ItemType Directory -Force -Path '<your clone>\spikes\netcode-proof-run'
C:\Windows\System32\curl.exe -fsSL -o '<your clone>\spikes\netcode-proof-run\r1-run.ps1' 'https://raw.githubusercontent.com/Mergincanli/Shamble-Frontlines/<commit>/spikes/netcode-proof-run/r1-run.ps1'
```
The new folder spikes\netcode-proof-run stays untracked in your clone: never add it to git, and delete it at the close with the run's other files (row G14), before your next `git pull` of main.

In plain words: git does not keep this folder, so never add it; you delete it at step 18, after the last run.

### Step 2. Check it (about half a minute)
Copy this into the window:
```powershell
(Microsoft.PowerShell.Utility\Get-FileHash '<your clone>\spikes\netcode-proof-run\r1-run.ps1' -Algorithm SHA256).Hash
```
It prints one long code. It must equal the SHA-256 in my preflight-day message, character for character; capital
and small letters count as the same here. If the two differ: This is not the reviewed script. Do not run it; tell me.

### Step 3. Start preflight (about 1 minute)
Copy this into the window:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File '<your clone>\spikes\netcode-proof-run\r1-run.ps1' preflight
```
- It runs for about a minute and touches no Hetzner machine. Each check prints a line that starts with PF (PF1 to
  PF15, with PF15 printed just before PF14) and says passed or failed; PF7 also prints the PATH it set. Its 97 practice
  walks print one line each that starts with REPLAY, and the sample file's own lines start with SAMPLE.
- PF15 connects four times to github.com: it reads GitHub's public SSH key, tries the jump and the file copy as far as
  the login, sends no key of yours and logs in to nothing. SSH prints several lines of its own there, all expected, such
  as 'Warning: Permanently added', 'Permission denied (publickey).' and 'Connection closed'. Wherever the screen says no
  machine was touched, it means no Hetzner machine.
- If the window shows red text and no line that starts with PF: if it says 'This PowerShell is not Windows PowerShell 5.1', close it, open the plain Windows PowerShell window and start again. Otherwise copy nothing from the window: type 'Preflight: red text before PF1' into this chat and wait for one line from me.
- That refusal reads in full:
  ```text
  This PowerShell is not Windows PowerShell 5.1. Start it from the plain 'Windows PowerShell' window.
  ```

### Step 4. Send what it ends with (about half a minute)
Its last line is one of these four.
- The screen shows:
  ```text
  Preflight passed. Drop this file into the chat: <path> (SHA-256 <hex>).
  ```
  All went well. Drop that file into the chat and paste the SHA-256 beside it.
- The screen shows:
  ```text
  Preflight found <n> failure(s), each named above. No machine was touched. Type them into the chat, and drop this file if one was made: <path>.
  ```
  Type each failure into the chat: the line or lines under each line that says failed, and each line that starts with
  "Not run". If such a line holds a folder path with your Windows user name in it, leave that part out. If the file
  it names is there, drop it too.
- The screen shows:
  ```text
  Another start of the script is running. Close the other window, or wait for it to end, then start preflight again. No machine was touched.
  ```
  Do what it says, then do step 3 again.
- The screen shows:
  ```text
  Preflight stopped on an error it does not handle. No machine was touched. Type the last step this screen names into the chat.
  Last step: PF<n>
  ```
  Type that last line into the chat.

## Before the run day

### Step 5. Your approvals paste (in the chat; not counted in your minutes)
Once your sample file has passed my check in the chat, your Advisor writes your approvals paste for R1: its cost cap
(EUR 1.00 before VAT) and each machine's delete-by (its creation plus 4 hours), at the commit your preflight ran. You
paste it into the chat as it comes. The run day comes after it, never before. The script holds no Hetzner access key
and creates nothing that costs money: what costs money is what you create in Hetzner, under that cap.

## The run day: when you start (about 18 minutes)
Keep the laptop plugged in, with its lid open, from here until you are back. The script keeps it awake.

### Step 6. Set the clock (about half a minute)
Set this laptop's clock: Settings, Time and language, Date and time, Sync now. Write your two Create times from this clock.

### Step 7. Your address into two firewall rules (about 3 minutes)
- Find your home address: search "what is my IP" in Brave. Type it only in Hetzner's console, never into a chat.
- In Hetzner, Firewalls: add it as the source of fw-rs's TCP 22 rule and of fw-lg's ICMP rule. Only these two (the old
  plan had four); never choose Any.
- If fw-rs has no TCP 22 rule, or fw-lg no ICMP rule (step 14 deletes a rule that Hetzner will not keep without a
  source), add it first: in fw-rs, Inbound, TCP, port 22, with your address as its source; in fw-lg, Inbound, ICMP,
  with your address as its source.
- Then count each rule's sources: fw-rs 1, 1, 1, 1 and fw-lg 1, 1. Each number is one rule's count of sources:
  fw-rs's four rules are UDP 30001-30032, TCP 31000-31032, TCP 9100 and TCP 22; fw-lg's two are TCP 22 and ICMP.
  Your address is the one source of fw-rs's TCP 22 and of fw-lg's ICMP; each other rule keeps its one machine
  address (LG's in fw-rs, RS's in fw-lg). If a count differs, or a rule shows Any, create no machine and tell me.

### Step 8. Make the run's key (about 2 minutes)
A new key for this run only; you delete it at step 15. Copy these three boxes into the window, one at a time.
- The key's folder (it may be there already):
  ```powershell
  Microsoft.PowerShell.Management\New-Item -ItemType Directory -Force -Path '<your clone>\.gate\npt-run-ssh'
  ```
- The key. It asks for a passphrase twice: press Enter each time. This key has none, since it lives only a few hours.
  ```powershell
  C:\Windows\System32\OpenSSH\ssh-keygen.exe -t ed25519 -f '<your clone>\.gate\npt-run-ssh\npt_r1' -C npt-r1
  ```
- Its public half, one line: copy it. In Hetzner, Security, SSH keys, Add SSH key: paste it and name it npt-r1.
  ```powershell
  Microsoft.PowerShell.Management\Get-Content '<your clone>\.gate\npt-run-ssh\npt_r1.pub'
  ```

### Step 9. Create LG, then RS (about 9 minutes)
- **First, preflight again.** Run step 3's command once more (about 1 minute). Go on only if its last line starts with
  'Preflight passed'; this time you need not send its file. If it ends any other way, create no machine, and do what
  step 4 says for that last line.
- **Ubuntu 24.04 for both.** Hetzner may preselect Ubuntu 26.04 on its Ubuntu card. Open the card's version list and
  pick 24.04, for LG and again for RS, before each Create.
- **LG first.** Add Server: Falkenstein, Ubuntu 24.04, CPX32, Primary IPv4 npt-lg, SSH key npt-r1 only (never the old
  npt-operator key), firewall fw-lg, label role=lg, and in Cloud config everything from this link:
  https://raw.githubusercontent.com/Mergincanli/Shamble-Frontlines/d17acc97da3af789dce9dca7742add5a6d30ae80/spikes/netcode-proof/ops/cloud-init/lg.yaml
  Write down L, the clock time you click Create.
- **Then RS the same way:** CCX23, Primary IPv4 npt-rs, SSH key npt-r1 only, firewall fw-rs, label role=rs, and in
  Cloud config everything from this link:
  https://raw.githubusercontent.com/Mergincanli/Shamble-Frontlines/d17acc97da3af789dce9dca7742add5a6d30ae80/spikes/netcode-proof/ops/cloud-init/rs.yaml
  Write down S.
- If a link does not open (GitHub down): open the same file from your clone in Notepad instead, and paste all of it:
  `<your clone>\.gate\npt-run\spikes\netcode-proof\ops\cloud-init\lg.yaml` (and `rs.yaml` beside it). The script
  checks what each machine got anyway.
- At step 10 the script asks you to confirm LG's address on Hetzner's Primary IPs page.
- If Hetzner refuses to create a machine in Falkenstein: delete what you created (LG first), tell me, and stop here.
  R1 waits for another day.

### Step 10. Start the run (about 1 minute)
Start it as soon as RS is created: its key check at step 11 must be done within 15 minutes of RS's start. Copy this
into the window:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File '<your clone>\spikes\netcode-proof-run\r1-run.ps1' run
```
It prints LG's kept address from `vms.txt` and asks:
```text
Type y if Hetzner's Primary IPs page shows this address for npt-lg
```
Open Hetzner's Primary IPs page. If npt-lg shows that address, type y and press Enter; if not, type n. After any other
answer it asks again.

If the last line starts with 'The laptop is not as your preflight left it':
if it names 'this window runs as administrator', close this window and open a plain Windows PowerShell window;
if it names 'another start of the script is running', close the other window. Then start the run again at once
with step 10's command. If it names anything else, change nothing: delete LG, then RS, and tell me what it names.

### Step 11. Check RS's key on its console (about 2 minutes)
Just before the fingerprint, SSH prints two lines of its own, both expected: one that starts 'Warning: Permanently
added' and one that ends 'Permission denied (publickey).' While RS is still starting, SSH may print other lines every
30 seconds, such as 'Connection refused' or 'Connection timed out'; the script keeps trying until it reads RS's key or
15 minutes have passed.

It prints RS's key fingerprint in groups of four and asks:
```text
Type the last two groups of four of the fingerprint on RS's Hetzner console (8 characters)
```
In Hetzner, open npt-rs's console (Servers, npt-rs, Console). Above its login line it shows "npt RS host keys
(SHA256):" and one line per key: take the line that ends in (ED25519). Type the last eight characters of its long code,
capital and small letters exactly as shown, and press Enter; spaces do not matter. Always type what the console shows,
never what this window shows. If they differ from the script's last two groups, it asks again, three tries in all within
the 15 minutes; then it stops and trusts nothing.

### Step 12. Leave it running (about half a minute)
- When the screen says 'RS answers. You can go now; be back by the times of README step 12.', you can go: nothing more
  needs you until you are back. The line comes a few seconds after step 11, or a minute or two later on a poor
  connection. Leave the window open.
- Your times, from L and S:
  - **Back by L + 3 h 30 min.**
  - **LG goes by L + 3 h 55 min at the latest, and RS by S + 3 h 55 min at the latest**, whatever the screen shows.
- While you are away the script prints the machines' delete-by estimates and a time to be back by. Your own times
  above win if they differ.
- If the run stops while you are still here (at step 10 or 11), its last line says what happened: do what it says,
  type it into the chat, and keep to the times above.
- If the window closed, or the laptop slept or lost its connection before the end: start the run again with step 10's
  command. It asks the two questions of steps 10 and 11 again, reads what RS has already done, and goes on, or stops
  with a line that says what to do. If you have already deleted LG, start it again all the same: once the server
  chain has started, the run needs only RS.

## The run day: when you come back (about 8 minutes)

### Step 13. Delete LG, then RS (about 4 minutes)
- **Look at the window first.** Before you delete anything, start the run again as in step 12's last point if the window
  closed or the laptop restarted before the end, or if the last line says that something on RS could not be read or that
  a copied file does not match: RS may still hold the results. Do this once, and only while step 12's times allow it.
- **LG** at once when the screen shows this, else by L + 3 h 55 min at the latest:
  ```text
  LG is free
  ```
- **RS** once the screen's last line is this one, else by S + 3 h 55 min at the latest:
  ```text
  Done. Delete LG, then RS, by your README times; the key in Hetzner and its two files; your address out of the two rules (fw-rs TCP 22, fw-lg ICMP); then send the results file.
  ```
  Done means the run reached its end. Your README times are the times of step 12.
- Before each delete, check in the delete dialog that its Primary IP (npt-lg or npt-rs) is not marked for deletion,
  with no bin icon on it: both addresses are kept for the next runs.
- Any other last line, after that check, means the run stopped: it says what happened and what to do, mostly "Delete LG,
  then RS, by your README times". Delete them now, by step 12's times at the latest, then type that last line into the
  chat. If the screen printed a line that starts with "Your results file:", send that file too, as at step 16. One such
  line is:
  ```text
  The run script stopped on an error it does not handle; nothing more is sent. Delete LG, then RS, by your README times. Send no file from the run folder; type the last step this screen names into the chat.
  ```
  With that one, send no file: type the line under it, which starts with "Last step:".
- If Hetzner's console does not work when you come to delete: the machines go on costing money. Tell me at once.

### Step 14. Your address out of the two rules (about 2 minutes)
In Hetzner, Firewalls: take your home address out of fw-rs's TCP 22 rule and fw-lg's ICMP rule. If Hetzner will not
save a rule without your address, delete that rule instead; step 7 adds it again on the next run day.

### Step 15. Delete the key (about 1 minute)
In Hetzner, Security, SSH keys: delete npt-r1. Then copy this into the window, to delete its two files on the laptop:
```powershell
Microsoft.PowerShell.Management\Remove-Item -LiteralPath '<your clone>\.gate\npt-run-ssh\npt_r1', '<your clone>\.gate\npt-run-ssh\npt_r1.pub'
```

### Step 16. Send the results file (about 1 minute)
The line that starts with "Your results file:" names the file and its SHA-256. Drop that file into the chat and paste
the SHA-256 beside it. Send nothing else from the run folder.

## After the last run of the test (R5), not after R1

### Step 17. The costs (after the last run; not counted in R1's minutes)
Read the costs in Hetzner's console beside each run's cap, and tell me.

### Step 18. The close (after the last run; not counted in R1's minutes)
Delete the run's files from your clone: the folder spikes\netcode-proof-run, and in `.gate` the folders npt-run,
npt-run-ssh, npt-results-raw and npt-replay, the file npt-run.lock and the npt-run-journal files. Remove the old
npt-operator key from Hetzner if it is still there. Do this before your next `git pull` of main.

## The checks behind each step (for your Advisor)
You need none of these ids. Each line names the plan's rows (`row B1`), the script's checks (`N31`), preflight's step
0 (`PF0`) and the rulings a step carries out, so the tests can tie every step of yours to the plan.
- Step 1: `N31`, `the script's fetch`
- Step 2: `PF0`, `N31`
- Step 3: `PF0`, `N31`, `ruling R58`, `ruling R59`, `ruling R83`, `ruling R84`
- Step 4: `ruling R54`, `ruling R57`
- Step 5: `row G1`, `row D1`
- Step 6: `ruling R35`
- Step 7: `row B1`, `C7`, `ruling R84`
- Step 8: `row B2`
- Step 9: `row B3`, `row B4`, `row D3`, `N2`, `C8 (c)`, `ruling R84`, `ruling R86`
- Step 10: `row B5`, `N2`, `N31`
- Step 11: `row B7`, `ruling R84`
- Step 12: `ruling R5`
- Step 13: `row T7`, `row D5`, `ruling R5`
- Step 14: `row T10`, `C7`, `ruling R84`
- Step 15: `row T11`, `C8 (c)`
- Step 16: `row T12`
- Step 17: `row D6`
- Step 18: `row G14`
