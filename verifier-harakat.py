#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Controle anti-oubli des harakat (voyelles arabes) sur tout le depot Mes sourates.
Usage : python -B verifier-harakat.py [dossier_depot]
Sortie : code 0 si tout mot arabe affiche porte des harakat, code 1 sinon.
"""
import os, re, sys

AR_WORD = re.compile(r'[\u0621-\u063A\u0641-\u064A\u064B-\u065F\u0670]{2,}')
HARAKAT = re.compile(r'[\u064B-\u0652\u0670]')
REGEX_CLASS = re.compile(r'\[[^\]]*[\u0621-\u064A][^\]]*\]')
# Dans arabe.js, WORDS(...,[['plain','vocalise','emoji','fr'],...]) garde volontairement
# la forme brute en 1er element (pour comparaison / mode sans voyelles) et la forme vocalisee en 2e.
ARABE_PLAIN_KEY = re.compile(r"\['[^']*[\u0621-\u064A][^']*',(?='[^']*[\u064B-\u0652\u0670])")

SKIP_FILES = {
    'coran-data.js',
    'trad-de.js', 'trad-en.js', 'trad-es.js', 'trad-fr.js',
    'trad-tk.js', 'trad-tr.js', 'trad-ur.js',
}

def check_repo(root):
    errors = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in ('.git', 'node_modules', '__pycache__')]
        for fn in sorted(filenames):
            if fn in SKIP_FILES or not fn.endswith(('.html', '.js')):
                continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root)
            lines = open(full, encoding='utf-8').read().splitlines()
            for lineno, line in enumerate(lines, 1):
                # Ignorer commentaires JS purs (// ou /*)
                stripped = line.strip()
                if stripped.startswith('//') or stripped.startswith('/*') or stripped.startswith('*'):
                    continue
                cleaned = REGEX_CLASS.sub('', line)
                if fn == 'arabe.js':
                    cleaned = ARABE_PLAIN_KEY.sub("[", cleaned)
                for w in AR_WORD.findall(cleaned):
                    if not HARAKAT.search(w):
                        errors.append((rel, lineno, w, stripped[:120]))
    return errors

def main():
    root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
    errs = check_repo(root)
    if errs:
        print(f"ECHEC HARAKAT : {len(errs)} mot(s) arabe(s) sans harakat :")
        for rel, ln, w, snip in errs[:40]:
            print(f"  {rel}:{ln} -> {w}  | {snip}")
        if len(errs) > 40:
            print(f"  ... et {len(errs) - 40} autres.")
        sys.exit(1)
    print("OK HARAKAT : 0 mot arabe affiche sans harakat.")
    sys.exit(0)

if __name__ == '__main__':
    main()
