#!/data/data/com.termux/files/usr/bin/bash
set -e

SLOT="${1:-0}"
MAX_WORKERS="${MAX_WORKERS:-0}"
BASE_URL="https://sadahaq.online"
DIR="$HOME/sadahaq_harvest"
LOG_DIR="$DIR/logs"
mkdir -p "$LOG_DIR"

termux-wake-lock 2>/dev/null || true
termux-setup-storage 2>/dev/null || true

for p in curl python tesseract openssh; do
  command -v "$p" >/dev/null 2>&1 || pkg install -y "$p" >/dev/null 2>&1 || true
done
pip install --quiet requests beautifulsoup4 pillow pytesseract >/dev/null 2>&1 || true

if [ "$SLOT" -eq 0 ] 2>/dev/null; then
  BRAND=$(getprop ro.product.brand 2>/dev/null | tr '[:upper:]' '[:lower:]' || true)
  MANUF=$(getprop ro.product.manufacturer 2>/dev/null | tr '[:upper:]' '[:lower:]' || true)
  MODEL=$(getprop ro.product.model 2>/dev/null || true)
  if echo "$BRAND $MANUF $MODEL" | grep -iq lava; then SLOT=1
  elif echo "$BRAND $MANUF $MODEL" | grep -iqE 'xiaomi|redmi|poco'; then SLOT=2
  elif echo "$BRAND $MANUF $MODEL" | grep -iq samsung; then SLOT=3
  else SLOT=1; fi
fi

curl -sL "$BASE_URL/termux.sh" | bash -s "$SLOT"

curl -sL "$BASE_URL/jamabandi_harvester.py" -o "$DIR/jamabandi_harvester.py"

if [ "$MAX_WORKERS" -le 0 ] 2>/dev/null; then
  MAX_WORKERS=$(nproc 2>/dev/null || echo 4)
fi
if [ "$MAX_WORKERS" -gt 10 ]; then MAX_WORKERS=10; fi

DISTRICTS="16 01 03 05 06 09 10 14 15 18"
i=0
for d in $DISTRICTS; do
  i=$((i+1))
  [ "$i" -le "$MAX_WORKERS" ] || break
  pgrep -f "jamabandi_harvester.py $d" >/dev/null 2>&1 && continue
  nohup python "$DIR/jamabandi_harvester.py" "$d" >> "$LOG_DIR/district_${d}.log" 2>&1 &
done

mkdir -p "$HOME/.termux/boot"
cat > "$HOME/.termux/boot/start_harvest_all.sh" <<EOF
#!/data/data/com.termux/files/usr/bin/bash
termux-wake-lock 2>/dev/null || true
nohup bash "$HOME/harvest-all.sh" "$SLOT" >/dev/null 2>&1 &
EOF
chmod +x "$HOME/.termux/boot/start_harvest_all.sh"

echo "Bridge slot: $SLOT"
echo "Parallel deed workers: $MAX_WORKERS"
echo "Logs: $LOG_DIR"
