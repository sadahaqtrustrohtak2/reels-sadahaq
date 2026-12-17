#!/data/data/com.termux/files/usr/bin/bash
set -e

echo "🚀 [1/3] Preparing Termux..."
termux-wake-lock 2>/dev/null || true
mkdir -p /sdcard/jamabandi_data 2>/dev/null || mkdir -p ./jamabandi_data

echo "📦 [2/3] Installing prerequisites..."
pkg install -y python tesseract 2>/dev/null
pip install requests beautifulsoup4 pillow pytesseract --quiet

echo "📥 [3/3] Downloading latest harvester engine..."
curl -sL https://sadahaq.online/jamabandi_harvester.py -o jamabandi_harvester.py

echo "🎉 Starting harvester now..."
python jamabandi_harvester.py "${1:-16}"
