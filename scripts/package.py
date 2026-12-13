from pathlib import Path
import re, zipfile, stat, json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(); sw=(root/'sw.js').read_text()
version=re.search(r'name="netcalc-version" content="([\d.]+)"',html)[1]
assert re.search(r"const VERSION='([^']+)'",sw)[1]==version
assert re.search(r"const CACHE='([^']+)'",sw)[1]=='netcalc-v'+version
assets=re.search(r'const FILES=(\[[^\n]+\]);',sw)[1]; assets=json.loads(assets.replace("'",'"'))
assert len(assets)==len(set(assets))
assert 'index.html' in assets and 'manifest.webmanifest' in assets
for name in re.findall(r'(?:src|href)="\./([^"#]+)"',html): assert name in assets, name
for name in assets: assert Path(name).name==name and (root/name).is_file(),name
for name in assets:
 if name.startswith('pwa-'): assert "VERSION='"+version+"'" in (root/name).read_text()
manifest=json.loads((root/'manifest.webmanifest').read_text())
for icon in manifest['icons']: assert icon['src'].removeprefix('./') in assets
out=root/'dist'; out.mkdir(exist_ok=True)
path=out/f'NetCalc-v{version}.zip'
with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED) as z:
 for name in [*assets,'sw.js','apache-netcalc.conf']:
  info=zipfile.ZipInfo(name); info.create_system=3; info.external_attr=(stat.S_IFREG|0o644)<<16; info.compress_type=zipfile.ZIP_DEFLATED; z.writestr(info,(root/name).read_bytes())
with zipfile.ZipFile(path) as z:
 assert z.testzip() is None
 assert all((i.external_attr>>16)&0o777==0o644 for i in z.infolist())
print(f'Validated {version}: {path}')
