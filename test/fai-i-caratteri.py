#!/usr/bin/env python3
"""I caratteri del PDF del fotolibro (cartella caratteri/).

Il PDF da stampare vuole i caratteri dentro il file: una tipografia che non
li trova li sostituisce, e il libro esce con un altro aspetto. I caratteri
dell'app arrivano da Google come woff2, che un PDF non sa usare: qui si fanno
i TrueType che servono al libro, una volta sola, e si mettono nel sito.

Sono gli stessi dell'app, con gli stessi assi:
- Fraunces semibold (i titoli e i numeri grandi), SOFT 100 e WONK 0 come
  nell'app, la grandezza ottica dei titoli (48);
- Fraunces corsivo (il sottotitolo d'oro), SOFT 100 e WONK 1 come nell'app;
- Plus Jakarta Sans 500 e 700 (le scritte piccole e le etichette);
- Caveat Brush (le frasi scritte a mano).

Ognuno ha l'alfabeto latino e il latino esteso (le lingue dell'Europa e i
nomi dei posti come Vyšehrad o Kraków): i pacchetti di Fontsource li danno in
due pezzi, che qui si istanziano (Fraunces e' variabile) e si uniscono. Le
tabelle per le legature e la crenatura no: il PDF mette le lettere una dopo
l'altra con la loro larghezza, e senza quelle tabelle i file pesano meno.

Licenza: SIL Open Font License 1.1 (caratteri/OFL.txt), che permette di
incorporarli nei documenti e di ridistribuirli; nessuno dei tre ha nomi
riservati.

Per rifarli (servono fonttools e brotli: pip install fonttools brotli):
    python3 test/fai-i-caratteri.py
I pacchetti si scaricano da npm in una cartella temporanea. Un carattere
rifatto prende un numero nuovo nel nome (VERSIONE qui sotto e CARATTERI_LIBRO
nell'app): la service worker li tiene per sempre col loro nome.
"""
import io
import os
import subprocess
import sys
import tarfile
import tempfile

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import merge as ftmerge
from fontTools import subset as ftsubset

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
DOVE = os.path.join(RADICE, 'caratteri')
VERSIONE = 1

PACCHETTI = {
    'fraunces': '@fontsource-variable/fraunces@5.3.0',
    'caveat': '@fontsource/caveat-brush@5.3.0',
    'jakarta': '@fontsource/plus-jakarta-sans@5.3.0',
}

# Le lettere da tenere: latino di base, Latin-1, latino esteso A, e i segni
# che il libro scrive (virgolette, lineette, puntini, euro, il punto in mezzo).
LETTERE = (list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) +
           [0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E,
            0x2022, 0x2026, 0x2032, 0x2033, 0x2039, 0x203A, 0x20AC, 0x2122,
            0x00B7, 0x2190, 0x2192, 0x2715, 0x2116])


def scarica(cartella):
    """I pacchetti npm, aperti in cartella/<nome>/package."""
    for nome, pac in PACCHETTI.items():
        uscita = subprocess.run(['npm', 'pack', pac, '--silent'], cwd=cartella,
                                check=True, capture_output=True, text=True).stdout.strip().splitlines()[-1]
        with tarfile.open(os.path.join(cartella, uscita)) as tf:
            tf.extractall(os.path.join(cartella, nome), filter='data')


def apri(percorso):
    f = TTFont(percorso)
    f.flavor = None
    return f


def istanza(percorso, assi):
    f = apri(percorso)
    if 'fvar' in f:
        f = instancer.instantiateVariableFont(f, assi, inplace=False)
    return f


def senza_tabelle_inutili(f):
    for t in ('GSUB', 'GPOS', 'GDEF', 'kern', 'STAT', 'MVAR', 'HVAR', 'avar', 'fvar', 'gvar', 'DSIG'):
        if t in f:
            del f[t]
    return f


def unisci(pezzi, famiglia, stile, file):
    """Unisce i pezzi (latino e latino esteso), tiene solo LETTERE e scrive
    caratteri/<file>. Il nome dentro il carattere resta quello vero."""
    tmp = []
    for i, f in enumerate(pezzi):
        senza_tabelle_inutili(f)
        b = io.BytesIO()
        f.save(b)
        p = os.path.join(tempfile.gettempdir(), f'geppgo-car-{file}-{i}.ttf')
        with open(p, 'wb') as h:
            h.write(b.getvalue())
        tmp.append(p)
    m = ftmerge.Merger()
    f = m.merge(tmp)
    opz = ftsubset.Options()
    opz.layout_features = []
    opz.name_IDs = ['*']
    opz.name_languages = ['*']
    opz.notdef_outline = True
    opz.glyph_names = False
    opz.hinting = False
    opz.desubroutinize = True
    s = ftsubset.Subsetter(opz)
    s.populate(unicodes=LETTERE)
    s.subset(f)
    # Il nome con cui il PDF lo chiama: niente spazi, come vuole PostScript.
    for rec in f['name'].names:
        if rec.nameID == 1:
            rec.string = famiglia
        elif rec.nameID == 2:
            rec.string = stile
        elif rec.nameID == 4:
            rec.string = f'{famiglia} {stile}'
        elif rec.nameID == 6:
            rec.string = (famiglia + '-' + stile).replace(' ', '')
    f['OS/2'].fsType = 0
    os.makedirs(DOVE, exist_ok=True)
    out = os.path.join(DOVE, file)
    f.save(out)
    for p in tmp:
        os.remove(p)
    coperte = len(set(f.getBestCmap().keys()) & set(LETTERE))
    print(f'{file:34} {os.path.getsize(out) / 1024:6.1f} KB  {coperte}/{len(LETTERE)} lettere')


def main():
    with tempfile.TemporaryDirectory() as cartella:
        scarica(cartella)
        fr = os.path.join(cartella, 'fraunces', 'package', 'files')
        cv = os.path.join(cartella, 'caveat', 'package', 'files')
        jk = os.path.join(cartella, 'jakarta', 'package', 'files')
        v = VERSIONE
        tondo = {'wght': 600, 'opsz': 48, 'SOFT': 100, 'WONK': 0}
        unisci([istanza(os.path.join(fr, f'fraunces-{p}-full-normal.woff2'), tondo) for p in ('latin', 'latin-ext')],
               'Fraunces', 'SemiBold', f'libro-fraunces-{v}.ttf')
        corsivo = {'wght': 500, 'opsz': 24, 'SOFT': 100, 'WONK': 1}
        unisci([istanza(os.path.join(fr, f'fraunces-{p}-full-italic.woff2'), corsivo) for p in ('latin', 'latin-ext')],
               'Fraunces', 'MediumItalic', f'libro-fraunces-corsivo-{v}.ttf')
        for peso, nome in ((500, 'Medium'), (700, 'Bold')):
            unisci([apri(os.path.join(jk, f'plus-jakarta-sans-{p}-{peso}-normal.woff')) for p in ('latin', 'latin-ext')],
                   'Plus Jakarta Sans', nome, f'libro-jakarta-{peso}-{v}.ttf')
        unisci([apri(os.path.join(cv, f'caveat-brush-{p}-400-normal.woff')) for p in ('latin', 'latin-ext')],
               'Caveat Brush', 'Regular', f'libro-caveat-{v}.ttf')
        # Le licenze, una dopo l'altra: e' la stessa OFL coi nomi di chi li ha fatti.
        with open(os.path.join(DOVE, 'OFL.txt'), 'w', encoding='utf-8') as h:
            h.write('I caratteri di questa cartella servono al PDF del fotolibro di GeppGo.\n'
                    'Sono istanze ridotte all\'alfabeto latino (vedi test/fai-i-caratteri.py) di:\n'
                    'Fraunces, Plus Jakarta Sans e Caveat Brush, tutti sotto la SIL Open Font License 1.1.\n\n')
            for nome in ('fraunces', 'jakarta', 'caveat'):
                with open(os.path.join(cartella, nome, 'package', 'LICENSE'), encoding='utf-8') as l:
                    h.write('=' * 72 + '\n' + l.read().strip() + '\n\n')


if __name__ == '__main__':
    sys.exit(main())
