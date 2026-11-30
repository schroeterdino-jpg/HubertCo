# Baut web/frogger.html aus Teilen von web/hubert.html + src/frogger_game.js
import re
s=open('web/hubert.html').read()
def cut(a,b):
    i=s.index(a); j=s.index(b,i); return s[i:j]
head=s[:s.index('<script>const VOX')].replace('<title>Hubert Jump</title>','<title>Hubert przez ulicę</title>')
parts=[cut('"use strict";','// ---------- Gegner'),cut('// ---------- Gegner','function tatArm'),cut('// ---------- Essen','function drawQBlock'),cut('// ---------- Ton','// ---------- Speicher')]
game=open('src/frogger_game.js').read()
out=head+'<script>const VOX = {};</script>\n<script>\n'+'\n'.join(parts)+'\n'+game+'\n</script>\n</body>\n</html>\n'
open('web/frogger.html','w').write(out)
