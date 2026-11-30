# Baut ein Spiel aus Teilen von web/hubert.html (Grafik, Ton, Stimme) + src/<name>_game.js
# Aufruf: python3 src/build.py pacman "Głodny Hubert"   -> web/pacman.html (danach Stimmen: gen_vox)
import sys
name,title=sys.argv[1],sys.argv[2]
s=open('web/hubert.html').read()
def cut(a,b):
    i=s.index(a); j=s.index(b,i); return s[i:j]
head=s[:s.index('<script>const VOX')].replace('<title>Hubert Jump</title>','<title>'+title+'</title>')
parts=[cut('"use strict";','// ---------- Gegner'),cut('// ---------- Gegner','// ---------- Essen'),cut('// ---------- Essen','function drawQBlock'),cut('// ---------- Ton','// ---------- Speicher'),cut('function sFart','function fartJump')]
game=open('src/'+name+'_game.js').read()
open('web/'+name+'.html','w').write(head+'<script>const VOX = {};</script>\n<script>\n'+'\n'.join(parts)+'\n'+game+'\n</script>\n</body>\n</html>\n')
