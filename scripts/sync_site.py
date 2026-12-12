"""Run after editing the catalog to refresh the self-contained Pages copy."""
import json
from pathlib import Path
from collections import Counter
root = Path(__file__).resolve().parents[1]
data = root/'site/data'
counts = Counter()
for name in ['prompts','capability-packs-v2','vph-import','video-prompts','general-prompts']:
    source = root/(name+'.json')
    target = data/source.name
    if source.exists():
        target.write_bytes(source.read_bytes())
    doc = json.loads(target.read_text())
    for row in doc.get('prompts',doc.get('packs',[])):
        counts[row['domain'] if name in ['general-prompts','video-prompts'] else 'Image'] += 1
import re
for file in ['index.html','collections/index.html','library/index.html']:
    page = root/'site'/file
    html = page.read_text()
    for key,value in dict(counts,Total=sum(counts.values()),Domains=len(counts)).items():
        html = re.sub(fr'(<span data-count="{key}">)\d+',lambda m:m[1]+str(value),html)
    html = re.sub(r'Search \d+ review-led',f'Search {sum(counts.values())} review-led',html)
    page.write_text(html)
