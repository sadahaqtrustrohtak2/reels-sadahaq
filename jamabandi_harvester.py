import os
import sys
import time
import json
import re
import io
import requests
from datetime import datetime
from bs4 import BeautifulSoup
from PIL import Image, ImageEnhance
import pytesseract

BASE_URL = "https://jamabandi.nic.in"
URL = BASE_URL + "/Deed/DeedSearch"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "*/*",
    "Accept-Language": "en-US,en;q=0.9",
    "Origin": BASE_URL,
    "Referer": URL
}

OUT_DIR = "/sdcard/jamabandi_data" if os.path.exists("/sdcard") else "./jamabandi_data"
os.makedirs(OUT_DIR, exist_ok=True)

# Known Haryana Tehsil maps for fallback
TEHSILS_MAP = {
    "16": [("093", "Rohtak"), ("094", "Meham"), ("095", "Sampla"), ("096", "Kalanaur"), ("133", "Lakhan Majra")],
    "01": [("001", "Ambala"), ("002", "Barara"), ("003", "Naraingarh"), ("004", "Saha"), ("005", "Shehzadpur")],
    "05": [("027", "Gurugram"), ("028", "Badshahpur"), ("029", "Farrukhnagar"), ("030", "Manesar"), ("031", "Pataudi"), ("032", "Sohna"), ("033", "Wazirabad")]
}

def ocr_solve(img_data):
    try:
        im = Image.open(io.BytesIO(img_data)).convert('L')
        im = ImageEnhance.Contrast(im).enhance(2.2).point(lambda p: 255 if p > 135 else 0)
        txt = pytesseract.image_to_string(im, config='--psm 7 -c tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789')
        return re.sub(r'[^a-zA-Z0-9]', '', txt).strip()[:6]
    except Exception:
        return ""

def serialize_all_form_fields(soup):
    data = {}
    form = soup.find('form') or soup
    for inp in form.find_all('input'):
        n = inp.get('name')
        if n:
            data[n] = inp.get('value', '')
    for sel in form.find_all('select'):
        n = sel.get('name')
        if n:
            selected_opt = sel.find('option', selected=True) or sel.find('option')
            data[n] = selected_opt.get('value', '') if selected_opt else ''
    return data

def harvest(dist_code="16", dist_name="Rohtak"):
    sess = requests.Session()
    sess.headers.update(HEADERS)
    print(f"\n🌐 Connecting to Jamabandi for {dist_name} ({dist_code})...")
    
    resp = sess.get(URL, timeout=30)
    soup = BeautifulSoup(resp.text, 'html.parser')
    
    form_data = serialize_all_form_fields(soup)
    form_data["__EVENTTARGET"] = "ctl00$ContentPlaceHolder1$ddldname"
    form_data["__EVENTARGUMENT"] = ""
    form_data["ctl00$ContentPlaceHolder1$ddldname"] = dist_code

    sm = soup.find('input', {'id': re.compile(r'ScriptManager', re.I)})
    if sm and sm.get('name'):
        form_data[sm.get('name')] = "ctl00$ContentPlaceHolder1$UpdatePanel1|ctl00$ContentPlaceHolder1$ddldname"
        form_data["__ASYNCPOST"] = "true"
        sess.headers["X-MicrosoftAjax"] = "Delta=true"
        sess.headers["X-Requested-With"] = "XMLHttpRequest"

    resp = sess.post(URL, data=form_data, timeout=35)
    sess.headers.pop("X-MicrosoftAjax", None)
    sess.headers.pop("X-Requested-With", None)

    soup = BeautifulSoup(resp.text, 'html.parser')
    
    tehsils = []
    sel = soup.find('select', {'id': re.compile(r'ddltname', re.I)}) or soup.find('select', {'name': re.compile(r'ddltname', re.I)})
    if sel:
        tehsils = [(o.get('value', '').strip(), o.get_text(strip=True)) for o in sel.find_all('option') if o.get('value') and o.get('value') not in ('0', '00', '')]

    if not tehsils and dist_code in TEHSILS_MAP:
        tehsils = TEHSILS_MAP[dist_code]
        print(f"🏢 Using mapped tehsils: {[t[1] for t in tehsils]}")
    else:
        print(f"🏢 Found {len(tehsils)} tehsils: {[t[1] for t in tehsils]}")

    if not tehsils:
        print(f"⚠️ Could not load tehsils for district {dist_code}.")
        return

    for teh_code, teh_name in tehsils:
        out_file = os.path.join(OUT_DIR, f"deeds_{dist_name.lower()}_{teh_name.lower()}.jsonl")
        print(f"\n--- Harvesting: {dist_name} / {teh_name} ---")
        
        search_data = serialize_all_form_fields(soup)
        search_data["ctl00$ContentPlaceHolder1$ddldname"] = dist_code
        search_data["ctl00$ContentPlaceHolder1$ddltname"] = teh_code
        search_data["ctl00$ContentPlaceHolder1$ddlDeedType"] = "01"  # SALE
        search_data["ctl00$ContentPlaceHolder1$txtfromdate"] = "01-01-2020"
        search_data["ctl00$ContentPlaceHolder1$txttodate"] = datetime.now().strftime("%d-%m-%Y")
        search_data["__EVENTTARGET"] = "ctl00$ContentPlaceHolder1$lnkSearch"
        search_data["__EVENTARGUMENT"] = ""

        searched = False
        for cap_try in range(1, 20):
            c_img = soup.find('img', {'src': re.compile(r'Captcha', re.I)})
            if not c_img:
                break
            cap_url = requests.compat.urljoin(BASE_URL, c_img.get('src', ''))
            cb = sess.get(cap_url, timeout=15).content
            code = ocr_solve(cb)
            print(f"  🔐 CAPTCHA #{cap_try}: {code}")

            search_data["ctl00$ContentPlaceHolder1$txtKhasraCaptcha"] = code
            resp = sess.post(URL, data=search_data, timeout=35)
            soup = BeautifulSoup(resp.text, 'html.parser')
            
            if "Invalid Captcha" not in soup.get_text() and "Enter Valid Captcha" not in soup.get_text():
                searched = True
                print("  🎉 Search accepted!")
                break
            time.sleep(1.2)

        if not searched:
            print(f"  ⚠️ Could not solve CAPTCHA for {teh_name}. Skipping.")
            continue

        total_teh = 0
        for page in range(1, 250):
            grid = soup.find('table', {'id': re.compile(r'grdRecords', re.I)})
            if not grid:
                for t in soup.find_all('table'):
                    if 'registry' in t.get_text().lower():
                        grid = t
                        break
            if not grid:
                break

            rows = [[c.get_text(strip=True) for c in tr.find_all('td')] for tr in grid.find_all('tr')]
            valid = [rw for rw in rows if len(rw) >= 5 and any(x.isdigit() for x in rw[:2])]
            if not valid:
                break

            with open(out_file, 'a', encoding='utf-8') as f:
                for rw in valid:
                    rec = {
                        "dist": dist_name,
                        "teh": teh_name,
                        "sr": rw[0],
                        "reg_no": rw[1],
                        "year": rw[2] if len(rw) > 2 else "",
                        "date": rw[3] if len(rw) > 3 else "",
                        "party": rw[4] if len(rw) > 4 else "",
                        "deed": rw[5] if len(rw) > 5 else "",
                        "sub": rw[6] if len(rw) > 6 else "",
                        "ts": datetime.now().isoformat()
                    }
                    f.write(json.dumps(rec, ensure_ascii=False) + '\n')

            total_teh += len(valid)
            print(f"  📑 Page {page}: Saved {len(valid)} deeds (Total: {total_teh})")

            np_str = f"Page${page + 1}"
            has_next = any(np_str in (a.get('href') or '') or a.get_text(strip=True) == str(page + 1) or '...' in a.get_text() for a in soup.find_all('a'))
            if not has_next:
                break

            page_data = serialize_all_form_fields(soup)
            page_data["__EVENTTARGET"] = "ctl00$ContentPlaceHolder1$grdRecords"
            page_data["__EVENTARGUMENT"] = np_str
            page_data["ctl00$ContentPlaceHolder1$ddldname"] = dist_code
            page_data["ctl00$ContentPlaceHolder1$ddltname"] = teh_code
            page_data["ctl00$ContentPlaceHolder1$ddlDeedType"] = "01"
            page_data["ctl00$ContentPlaceHolder1$txtfromdate"] = "01-01-2020"
            page_data["ctl00$ContentPlaceHolder1$txttodate"] = datetime.now().strftime("%d-%m-%Y")
            page_data["ctl00$ContentPlaceHolder1$txtKhasraCaptcha"] = ""

            resp = sess.post(URL, data=page_data, timeout=35)
            soup = BeautifulSoup(resp.text, 'html.parser')
            time.sleep(1.2)

        print(f"✅ {teh_name} finished: {total_teh} deeds saved in {out_file}")

if __name__ == '__main__':
    d_code = sys.argv[1] if len(sys.argv) > 1 else "16"
    harvest(d_code, "Rohtak")
