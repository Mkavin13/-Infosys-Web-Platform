import urllib.request
import re
import ssl
import sys

ssl._create_default_https_context = ssl._create_unverified_context
url = 'https://pixabay.com/videos/wormhole-space-time-travel-6797/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    html = urllib.request.urlopen(req).read().decode('utf-8')
    m = re.search(r'"contentUrl":"(https://[^\"]+\.mp4[^\"]*)"', html)
    if m:
        video_url = m.group(1)
        print("Found URL:", video_url)
        print("Downloading to frontend/public/background.mp4...")
        
        # Need a Request with User-Agent to download as well sometimes, but urlretrieve might work.
        # Let's do it with urlopen and write to file to be safe.
        req_dl = urllib.request.Request(video_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req_dl) as response, open('frontend/public/background.mp4', 'wb') as out_file:
            data = response.read()
            out_file.write(data)
        print("Done!")
    else:
        print("Not found")
except Exception as e:
    print("Error:", e)
