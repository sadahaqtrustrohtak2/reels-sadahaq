#!/data/data/com.termux/files/usr/bin/bash
# ==============================================================================
# ZERO-EFFORT RESILIENT REVERSE BRIDGE & AUTO-HARVEST AGENT (MULTI-DEVICE)
# Direct SOCKS5 + Reverse Admin + Foreground Live Dashboard Monitor
# ==============================================================================

echo "============================================="
echo "🔗 Initializing Assistant Termux Bridge (v3.0)"
echo "============================================="

# 1. Device Identification
BRAND=$(getprop ro.product.brand 2>/dev/null | tr "[:upper:]" "[:lower:]")
MANUF=$(getprop ro.product.manufacturer 2>/dev/null | tr "[:upper:]" "[:lower:]")
MODEL=$(getprop ro.product.model 2>/dev/null || echo "Android Device")

echo "📱 Detected Device: $MODEL ($BRAND / $MANUF)"

# Determine Device Slot, Tunnel Port & SOCKS Port
# Slot 1: Lava Agni (9022 -> SOCKS 10800)
# Slot 2: Samsung A21s (9023 -> SOCKS 10801)
# Slot 3: iPhone 13 Pro (9024 -> SOCKS 10802)
# Slot 4-10: Additional devices (9025-9031 -> SOCKS 10803-10809)
if [ -n "$1" ]; then
    if [ "$1" -ge 9000 ] 2>/dev/null; then
        TUNNEL_PORT="$1"
        SLOT=$((TUNNEL_PORT - 9021))
    elif [ "$1" -ge 1 ] 2>/dev/null && [ "$1" -le 20 ] 2>/dev/null; then
        SLOT="$1"
        TUNNEL_PORT=$((9021 + SLOT))
    else
        SLOT=2
        TUNNEL_PORT=9023
    fi
elif echo "$BRAND $MANUF" | grep -iq "lava"; then
    SLOT=1
    TUNNEL_PORT=9022
elif echo "$BRAND $MANUF" | grep -iq "samsung"; then
    SLOT=2
    TUNNEL_PORT=9023
else
    SLOT=2
    TUNNEL_PORT=9023
fi

SOCKS_PORT=$((10800 + SLOT - 1))

echo "🔌 Assigned Slot: #$SLOT | Bridge Port: $TUNNEL_PORT | SOCKS Proxy: $SOCKS_PORT"

# 2. Acquire wake lock so connection stays alive
termux-wake-lock 2>/dev/null || true

# 3. Storage Permission Check
if [ ! -d "$HOME/storage" ] && [ ! -r "/sdcard/DCIM" ]; then
    echo "📁 Requesting storage permissions..."
    termux-setup-storage
    sleep 2
fi

# 4. Install Prerequisites (OpenSSH, curl, netcat)
echo "📦 Ensuring prerequisites are installed..."
pkg install -y openssh termux-tools curl netcat-openbsd 2>/dev/null || pkg install -y openssh termux-tools curl 2>/dev/null

# 5. Ensure Hostkeys exist for Termux sshd
ssh-keygen -A >/dev/null 2>&1 || true

# 6. Setup SSH directory and authorize Assistant VM key
mkdir -p ~/.ssh
chmod 700 ~/.ssh

cat << "KEYEOF" > ~/.ssh/authorized_keys
ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQDGOCru7kU1N6zyNjxzpZyHs5IG0pUy9LiIZd4lxGgGpkBqkKfHHEtQmWxa75NT82AXebYi6bzLUch+4U2RVCBBsRC6P+Is0daKIxpIMxvjUCtuYbgf5X8ANjHCjsTqqgpSDANlZ0ufvFrglwuH4mOw6zfA8Ezjnr34d6DVrfAE/rrQadGm9OH6LXgAiKSzQuGcpgMSuhCnhKWCZDWRAr4RaPLPjYebIjifAURwp5vYXL5lh1ryP8nGHvSKYpHb0mRrFHJLhDFx6Rp0FmTfam/ZKmXpvVFKJzTXRf+bcXk+Ylo1bIPKx85EkPbYHl5t1N0iaxgHTxvC2Ysh1axMOPnH sadahaqtrustrohtak2@scraper-permanent
KEYEOF
chmod 600 ~/.ssh/authorized_keys

# 7. Write phone authentication key
cat << "KEYEOF" > ~/.ssh/id_phone_reverse
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACDXAiOL1U6D1fz84RW+t2tNTruzKwMg94Cmg2hjaafRuAAAAKgCnOuLApzr
iwAAAAtzc2gtZWQyNTUxOQAAACDXAiOL1U6D1fz84RW+t2tNTruzKwMg94Cmg2hjaafRuA
AAAEDRb381pRaITVhK05Z+JXri/6FS9/DSCgANXOEne8OicNcCI4vVToPV/PzhFb63a01O
u7MrAyD3gKaDaGNpp9G4AAAAJXNhZGFoYXF0cnVzdHJvaHRhazJAc2NyYXBlci1wZXJtYW
5lbnQ=
-----END OPENSSH PRIVATE KEY-----
KEYEOF
chmod 600 ~/.ssh/id_phone_reverse

# 8. Deploy Battle-Tested Supervisor Daemon with DIRECT SOCKS5
cat << "SVCEOF" > ~/.auto_bridge_service.sh
#!/data/data/com.termux/files/usr/bin/bash
TUNNEL_PORT="__TUNNEL_PORT__"
SOCKS_PORT="__SOCKS_PORT__"
SERVER_IP="35.238.169.145"
SERVER_PORT=22
LOCAL_PORT=8022
KEY="$HOME/.ssh/id_phone_reverse"
USER="sadahaqtrustrohtak2"
LOG_FILE="$HOME/bridge_daemon.log"

log() {
    echo "[$(date "+%Y-%m-%d %H:%M:%S")] $1" >> "$LOG_FILE"
}

if [ -f "$LOG_FILE" ] && [ $(wc -c < "$LOG_FILE") -gt 1048576 ]; then
    tail -n 1000 "$LOG_FILE" > "$LOG_FILE.tmp" && mv "$LOG_FILE.tmp" "$LOG_FILE"
fi

log "=== Phone Bridge Supervisor Started (Port $TUNNEL_PORT | SOCKS $SOCKS_PORT) ==="

termux-wake-lock 2>/dev/null || true

ensure_local_sshd() {
    if ! nc -z 127.0.0.1 $LOCAL_PORT 2>/dev/null; then
        log "Starting local Termux sshd on port $LOCAL_PORT..."
        ssh-keygen -A >/dev/null 2>&1 || true
        sshd -p $LOCAL_PORT 2>/dev/null || true
    fi
}

check_internet() {
    curl -s --connect-timeout 3 --max-time 4 "http://connectivitycheck.gstatic.com/generate_204" > /dev/null 2>&1
}

while true; do
    ensure_local_sshd
    termux-wake-lock 2>/dev/null || true

    if ! check_internet; then
        log "Internet unavailable. Waiting for connection..."
        pkill -f "ssh.*${TUNNEL_PORT}" 2>/dev/null || true
        while ! check_internet; do
            sleep 4
        done
        log "Internet restored! Ready to connect bridge."
        sleep 1
    fi

    if ! pgrep -f "ssh.*${TUNNEL_PORT}" > /dev/null 2>&1; then
        log "Launching dual reverse SSH tunnel (SOCKS: $SOCKS_PORT, Admin: $TUNNEL_PORT)..."
        ssh -N -T \
            -R ${SOCKS_PORT} \
            -R ${TUNNEL_PORT}:127.0.0.1:${LOCAL_PORT} \
            -i "$KEY" \
            -p "$SERVER_PORT" \
            -o StrictHostKeyChecking=no \
            -o UserKnownHostsFile=/dev/null \
            -o ServerAliveInterval=5 \
            -o ServerAliveCountMax=2 \
            -o ConnectTimeout=6 \
            -o ExitOnForwardFailure=yes \
            -o TCPKeepAlive=yes \
            ${USER}@${SERVER_IP} >> "$LOG_FILE" 2>&1 &
        sleep 3
    fi

    sleep 8
done
SVCEOF

sed -i "s/__TUNNEL_PORT__/${TUNNEL_PORT}/g" ~/.auto_bridge_service.sh
sed -i "s/__SOCKS_PORT__/${SOCKS_PORT}/g" ~/.auto_bridge_service.sh
chmod +x ~/.auto_bridge_service.sh

# 9. Register auto-start in ~/.bashrc so daemon restarts if Termux opens
if ! grep -q "auto_bridge_service.sh" ~/.bashrc 2>/dev/null; then
    cat << "BASHRC_EOF" >> ~/.bashrc

# Auto-start Assistant Phone Bridge Daemon
if ! pgrep -f "auto_bridge_service.sh" >/dev/null 2>&1; then
    nohup bash ~/.auto_bridge_service.sh > ~/.auto_bridge.log 2>&1 &
fi
BASHRC_EOF
fi

# 10. Register in ~/.termux/boot for automatic boot startup (Termux:Boot app)
mkdir -p ~/.termux/boot
cat << "BOOT_EOF" > ~/.termux/boot/start_bridge.sh
#!/data/data/com.termux/files/usr/bin/bash
termux-wake-lock 2>/dev/null || true
nohup bash ~/.auto_bridge_service.sh > ~/.auto_bridge.log 2>&1 &
BOOT_EOF
chmod +x ~/.termux/boot/start_bridge.sh

# 11. Kill any existing instances and launch clean service
pkill -f "auto_bridge_service.sh" 2>/dev/null || true
pkill -f "ssh.*${TUNNEL_PORT}" 2>/dev/null || true
sleep 1

nohup bash ~/.auto_bridge_service.sh > ~/.auto_bridge.log 2>&1 &
sleep 2

# 12. FOREGROUND LIVE MONITOR DASHBOARD (Never leaves a dead/misleading screen)
cleanup() {
    clear
    echo "============================================================"
    echo "🛑 BRIDGE DISCONNECTED / TERMINAL CLOSED"
    echo "============================================================"
    pkill -f "ssh.*${TUNNEL_PORT}" 2>/dev/null || true
    pkill -f "auto_bridge_service.sh" 2>/dev/null || true
    termux-wake-unlock 2>/dev/null || true
    echo "Tunnels stopped. To restart, run:"
    echo "  curl -sL https://sadahaq.online/connect.sh | bash -s $SLOT"
    echo "============================================================"
    exit 0
}
trap cleanup INT TERM

while true; do
    clear
    NOW=$(date '+%H:%M:%S')
    MY_IP=$(curl -s --connect-timeout 2 --max-time 3 https://api.ipify.org 2>/dev/null)
    TUNNEL_PID=$(pgrep -f "ssh.*${TUNNEL_PORT}" | head -n 1)
    
    SERVER_OK=0
    if nc -z -w 2 35.238.169.145 22 2>/dev/null; then
        SERVER_OK=1
    fi
    
    echo "============================================================"
    echo "        🚀 SADAHAQ HARVESTER PHONE BRIDGE (LIVE) 📡          "
    echo "============================================================"
    echo " 📱 Device: $MODEL ($BRAND / $MANUF)"
    echo " 🔌 Slot: #$SLOT | Bridge Port: $TUNNEL_PORT | SOCKS Proxy: $SOCKS_PORT"
    echo " 🌐 Current Phone IP: ${MY_IP:-'NO INTERNET (CHECK NETWORK)'}"
    echo "------------------------------------------------------------"
    
    if [ -n "$TUNNEL_PID" ] && [ -n "$MY_IP" ] && [ "$SERVER_OK" -eq 1 ]; then
        echo -e " 🟢 \033[1;32mSTATUS: [ONLINE & ROUTING HARVEST TRAFFIC]\033[0m"
        echo " ⏱️  Heartbeat: $NOW | PID: $TUNNEL_PID | Latency: OK"
        echo " 🔋 Keep Termux visible or minimized with Wake-Lock active."
    elif [ -z "$MY_IP" ]; then
        echo -e " 🔴 \033[1;31mSTATUS: [NO INTERNET ON THIS PHONE!]\033[0m"
        echo " ⚠️  Wi-Fi or Mobile Data is disconnected. Reconnecting..."
    elif [ "$SERVER_OK" -eq 0 ]; then
        echo -e " 🔴 \033[1;31mSTATUS: [GCP SERVER UNREACHABLE!]\033[0m"
        echo " ⚠️  Cannot reach 35.238.169.145:22. Check carrier connection."
    else
        echo -e " 🟡 \033[1;33mSTATUS: [CONNECTING TO CLUSTER...]\033[0m"
        echo " 🔄 Establishing encrypted SSH reverse tunnel..."
    fi
    
    echo "============================================================"
    echo " ⚡ Press [Ctrl+C] to Disconnect and Close Terminal."
    
    sleep 3
done
