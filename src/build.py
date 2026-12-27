# Unisce i file di src/ nella pagina pubblicata: python src/build.py
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda f:open(os.path.join(R,'src',f),encoding='utf8').read()
js='\n'.join(rd(f) for f in('icons.js','style.js','app.js'))
head='<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icona-180.png">\n<link rel="icon" href="icona-192.png">'
page=rd('index.html').replace('/*APP*/',js).replace('<!--HEAD-->',head)
open(os.path.join(R,'index.html'),'w',encoding='utf8',newline='\n').write(page)
print('index.html aggiornato,',len(page),'caratteri')
