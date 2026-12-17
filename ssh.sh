#!/data/data/com.termux/files/usr/bin/bash
# ==============================================================================
# SADAHAQ MULTI-VM TERMUX SSH & FILE TRANSFER INSTALLER
# Instant Passwordless Access:
#   ssh dec  (or ssh dev) -> Antigravity Dev VM (35.206.78.149)
#   ssh gcp               -> GCP Production VM  (35.238.169.145)
#   ssh het               -> Hetzner Legal VM   (91.99.28.36)
# ==============================================================================

set -e

echo "============================================================"
echo " 🚀 SadaHaq Termux Multi-VM SSH & File Bridge Installer"
echo "============================================================"

# 1. Install OpenSSH, nano, rsync, curl in Termux (if running on Android Termux)
if command -v pkg >/dev/null 2>&1; then
    echo "📦 Checking Termux packages (openssh, nano, rsync, curl)..."
    pkg install -y openssh nano rsync curl termux-tools 2>/dev/null || true
    if [ ! -d "$HOME/storage" ] && command -v termux-setup-storage >/dev/null 2>&1; then
        echo "📁 Enabling Android storage access (~/storage/downloads)..."
        termux-setup-storage || true
    fi
    BIN_DIR="/data/data/com.termux/files/usr/bin"
else
    mkdir -p "$HOME/.local/bin"
    BIN_DIR="$HOME/.local/bin"
fi

# 2. Setup ~/.ssh directory and VM access key
mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"

cat << 'KEYEOF' > "$HOME/.ssh/id_sadahaq_vm"
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACDXAiOL1U6D1fz84RW+t2tNTruzKwMg94Cmg2hjaafRuAAAAKgCnOuLApzr
iwAAAAtzc2gtZWQyNTUxOQAAACDXAiOL1U6D1fz84RW+t2tNTruzKwMg94Cmg2hjaafRuA
AAAEDRb381pRaITVhK05Z+JXri/6FS9/DSCgANXOEne8OicNcCI4vVToPV/PzhFb63a01O
u7MrAyD3gKaDaGNpp9G4AAAAJXNhZGFoYXF0cnVzdHJvaHRhazJAc2NyYXBlci1wZXJtYW
5lbnQ=
-----END OPENSSH PRIVATE KEY-----
KEYEOF
chmod 600 "$HOME/.ssh/id_sadahaq_vm"

# Keep id_phone_reverse in sync if used by connect.sh
cp -f "$HOME/.ssh/id_sadahaq_vm" "$HOME/.ssh/id_phone_reverse"
chmod 600 "$HOME/.ssh/id_phone_reverse"

# 3. Configure ~/.ssh/config for `ssh dec`, `ssh dev`, `ssh gcp`, `ssh het`
touch "$HOME/.ssh/config"
chmod 600 "$HOME/.ssh/config"

# Remove previous managed block if re-running
if grep -q "# BEGIN SADAHAQ VM CONFIG" "$HOME/.ssh/config" 2>/dev/null; then
    sed -i '/# BEGIN SADAHAQ VM CONFIG/,/# END SADAHAQ VM CONFIG/d' "$HOME/.ssh/config"
fi

cat << 'CFGEOF' >> "$HOME/.ssh/config"
# BEGIN SADAHAQ VM CONFIG
Host dec dev agy dev-server 35.206.78.149
    HostName 35.206.78.149
    User sadahaqtrustrohtak1
    IdentityFile ~/.ssh/id_sadahaq_vm
    StrictHostKeyChecking accept-new
    ServerAliveInterval 30
    ServerAliveCountMax 5

Host gcp gcp-pgadmin pgadmin 35.238.169.145
    HostName 35.238.169.145
    User sadahaqtrustrohtak2
    IdentityFile ~/.ssh/id_sadahaq_vm
    StrictHostKeyChecking accept-new
    ServerAliveInterval 30
    ServerAliveCountMax 5

Host het hetzner hetzner-legal 91.99.28.36
    HostName 91.99.28.36
    User root
    IdentityFile ~/.ssh/id_sadahaq_vm
    StrictHostKeyChecking accept-new
    ServerAliveInterval 30
    ServerAliveCountMax 5
# END SADAHAQ VM CONFIG
CFGEOF
chmod 600 "$HOME/.ssh/config"

# 4. Install quick helper tools: vm-cp (copy file to VM) & vm-nano (edit file directly on VM)
cat << 'CPEOF' > "$BIN_DIR/vm-cp"
#!/usr/bin/env bash
# Usage: vm-cp <local_file_or_dir> [dec|dev|gcp|het] [remote_path]
if [ -z "$1" ]; then
    echo "Usage: vm-cp <local_file> [dec|gcp|het] [remote_path]"
    echo "Example: vm-cp ~/storage/downloads/doc.pdf dec ~/"
    exit 1
fi
SRC="$1"
TARGET_VM="${2:-dec}"
REMOTE_PATH="${3:-~/}"
echo "📤 Copying '$SRC' -> ${TARGET_VM}:${REMOTE_PATH} ..."
scp -r "$SRC" "${TARGET_VM}:${REMOTE_PATH}"
echo "✅ Done! File available on ${TARGET_VM}:${REMOTE_PATH}"
CPEOF
chmod +x "$BIN_DIR/vm-cp"

cat << 'NANOEOF' > "$BIN_DIR/vm-nano"
#!/usr/bin/env bash
# Usage: vm-nano [filename] [dec|dev|gcp|het]
FILE="${1:-agent_notes.txt}"
TARGET_VM="${2:-dec}"
echo "📝 Opening nano for '${FILE}' on ${TARGET_VM}..."
ssh -t "$TARGET_VM" "nano \"$FILE\""
NANOEOF
chmod +x "$BIN_DIR/vm-nano"

# 5. Add convenient shell aliases to ~/.bashrc
touch "$HOME/.bashrc"
if grep -q "# BEGIN SADAHAQ VM ALIASES" "$HOME/.bashrc" 2>/dev/null; then
    sed -i '/# BEGIN SADAHAQ VM ALIASES/,/# END SADAHAQ VM ALIASES/d' "$HOME/.bashrc"
fi

cat << 'ALIASEOF' >> "$HOME/.bashrc"
# BEGIN SADAHAQ VM ALIASES
alias dec='ssh dec'
alias dev='ssh dev'
alias gcp='ssh gcp'
alias het='ssh het'
# END SADAHAQ VM ALIASES
ALIASEOF

echo ""
echo "============================================================"
echo " ✅ INSTALLED SUCCESSFULLY! ALL 3 VMs READY IN TERMUX"
echo "============================================================"
echo " 🖥️  1. CONNECT TO ANY VM:"
echo "     ssh dec    (or: ssh dev) -> Antigravity Dev VM (35.206.78.149)"
echo "     ssh gcp                  -> GCP Production VM  (35.238.169.145)"
echo "     ssh het                  -> Hetzner Legal VM   (91.99.28.36)"
echo ""
echo " 📂  2. COPY FILES FROM ANDROID TO ANY VM (scp / vm-cp):"
echo "     scp myfile.txt dec:~/"
echo "     scp ~/storage/downloads/file.pdf dec:~/"
echo "     vm-cp ~/storage/downloads/file.pdf dec ~/"
echo ""
echo " 📝  3. CREATE / PASTE CONTENT DIRECTLY VIA NANO ON VM:"
echo "     ssh -t dec \"nano ~/paste.txt\""
echo "     vm-nano ~/paste.txt dec"
echo "============================================================"
