from pathlib import Path
from urllib.request import Request,urlopen
import re, subprocess
p=Path(__file__).parent/'dist/assets'
url='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Frank+Ruhl+Libre:wght@400;500&family=Manrope:wght@400;500&display=swap'
css=urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'})).read().decode()
for i,u in enumerate(dict.fromkeys(re.findall(r'url\((https://[^)]+)\)',css))):
 ext='.woff2' if '.woff2' in u else '.ttf'
 name=f'font-{i}{ext}'
 subprocess.run(['curl','--fail','--silent','--show-error','-L','--retry','3',u,'-o',str(p/name)],check=True)
 css=css.replace(u,'/assets/'+name)
(p/'fonts.css').write_text(css)
print('Fonts downloaded locally')
