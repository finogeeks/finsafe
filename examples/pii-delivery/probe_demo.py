"""Capture one synthetic trial from a running Windows `finsafe demo inspector`.

Uses the same /inspect POST as the delivered page. Does not answer native dialogs.
The demo's received event is a component observation, not an independent packet tap.
"""
import argparse
import datetime
import json
import pathlib
import time
import urllib.parse
import urllib.request

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--url', required=True)
p.add_argument('--trial', required=True)
p.add_argument('--action', choices=['block', 'warning', 'approval_required'], required=True)
p.add_argument('--text', required=True)
p.add_argument('--output', type=pathlib.Path, required=True)
a = p.parse_args()
u = urllib.parse.urlsplit(a.url)
if u.scheme != 'http' or u.hostname != '127.0.0.1' or u.path not in ('', '/'):
    p.error('use the loopback HTTP origin printed by your own demo')
a.output.mkdir(parents=True, exist_ok=False)
payload = {'text': a.text, 'action': a.action}
(a.output / 'input.json').write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
start = time.monotonic()
with (a.output / 'events.ndjson').open('wb') as raw, (a.output / 'timeline.ndjson').open('w', encoding='utf-8') as timeline:
    req = urllib.request.Request(a.url.rstrip('/') + '/inspect', data=json.dumps(payload).encode(), headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=240) as response:
        for line in response:
            raw.write(line)
            raw.flush()
            event = json.loads(line)
            record = {'trial': a.trial, 'time': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'elapsed_s': round(time.monotonic()-start, 3), 'event': event}
            timeline.write(json.dumps(record, ensure_ascii=False) + '\n')
            timeline.flush()
            print(json.dumps(record, ensure_ascii=False), flush=True)
