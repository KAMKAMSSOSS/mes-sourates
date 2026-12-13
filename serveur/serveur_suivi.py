"""Collecte de la progression de « Mes sourates », par appareil. Python seul, écoute sur 127.0.0.1.

Servi aux appareils par : tailscale serve --set-path=/suivi  (seuls les comptes du réseau privé y accèdent).
Données (à analyser) dans donnees\\ à côté de ce fichier :
  appareils.json      un appareil = un nom, un type, la dernière progression
  evenements.jsonl    une ligne par événement (ouverture, durée, vérification d'écriture, erreur)
  instantanes.jsonl   la progression de chaque appareil à chaque changement
config.json (facultatif) : {"port": 8769, "origine": "https://…:8443"}
"""
import csv, io, json, os, sys, threading, time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

ICI = os.path.dirname(os.path.abspath(__file__))
DOSSIER = os.environ.get("SUIVI_DONNEES") or os.path.join(ICI, "donnees")
TEST = os.environ.get("SUIVI_TEST") == "1"
MAX_APPAREILS, MAX_CORPS = 20, 600_000
VERROU = threading.Lock()


def config():
    try:
        with open(os.path.join(ICI, "config.json"), encoding="utf-8-sig") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


CFG = config()


def chemin(nom):
    os.makedirs(DOSSIER, exist_ok=True)
    return os.path.join(DOSSIER, nom)


def appareils():
    try:
        with open(chemin("appareils.json"), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def ecrire_appareils(a):
    tmp = chemin("appareils.tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(a, f, ensure_ascii=False, indent=1)
    os.replace(tmp, chemin("appareils.json"))


def lignes(nom):
    try:
        with open(chemin(nom), encoding="utf-8") as f:
            for l in f:
                try:
                    yield json.loads(l)
                except ValueError:
                    continue
    except OSError:
        return


def ajouter(nom, objets):
    with open(chemin(nom), "a", encoding="utf-8") as f:
        for o in objets:
            f.write(json.dumps(o, ensure_ascii=False) + "\n")


def texte(v, n):
    return str(v or "")[:n]


def nombre(v):
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) else 0


def evenement(e, ida):
    return {"appareil": ida, "t": int(nombre(e.get("t"))), "type": texte(e.get("type"), 20), "app": texte(e.get("app"), 40),
            "n": nombre(e.get("n")), "ref": texte(e.get("ref"), 120)}


def recevoir(corps):
    a = corps.get("appareil") or {}
    ida = texte(a.get("id"), 40)
    if not ida:
        raise ValueError("appareil")
    recus = [evenement(e, ida) for e in (corps.get("evenements") or [])[:2500] if isinstance(e, dict)]
    with VERROU:
        tous = appareils()
        fiche = tous.get(ida)
        if fiche is None:
            if len(tous) >= MAX_APPAREILS:
                raise ValueError("trop d'appareils")
            type_ = texte(a.get("type"), 30) or "Appareil"
            rang = 1 + sum(1 for x in tous.values() if x["type"] == type_)
            fiche = tous[ida] = {"nom": "%s %d" % (type_, rang), "type": type_, "premier": int(time.time() * 1000), "dernier_t": 0, "instantane": {}}
        nouveaux = [e for e in recus if e["t"] > fiche["dernier_t"]]  # un renvoi ne compte pas deux fois
        if nouveaux:
            ajouter("evenements.jsonl", nouveaux)
            fiche["dernier_t"] = max(e["t"] for e in nouveaux)
        inst = corps.get("instantane")
        if isinstance(inst, dict) and len(json.dumps(inst)) < 60_000 and inst != fiche["instantane"]:
            fiche["instantane"] = inst
            ajouter("instantanes.jsonl", [{"appareil": ida, "t": int(time.time() * 1000), "instantane": inst}])
        fiche["vu"] = int(time.time() * 1000)
        fiche["version"] = texte(corps.get("version"), 12)
        ecrire_appareils(tous)
    return {"ok": True, "nom": fiche["nom"], "recus": len(nouveaux)}


def stats():
    with VERROU:
        tous = appareils()
        ev = {}
        for e in lignes("evenements.jsonl"):
            ev.setdefault(e.get("appareil"), []).append(e)
    return {"appareils": [dict(f, id=i, evenements=ev.get(i, [])[-4000:]) for i, f in sorted(tous.items(), key=lambda x: x[1]["premier"])]}


def export_csv():
    with VERROU:
        tous = appareils()
        s = io.StringIO()
        w = csv.writer(s, delimiter=";", lineterminator="\r\n")
        w.writerow(["appareil", "type", "date", "heure", "evenement", "application", "valeur", "detail"])
        for e in lignes("evenements.jsonl"):
            f = tous.get(e.get("appareil"), {})
            d = time.localtime(nombre(e.get("t")) / 1000)
            ref = str(e.get("ref", ""))
            if ref[:1] in ("=", "+", "-", "@"):
                ref = "'" + ref  # pas de formule dans le tableur
            w.writerow([f.get("nom", e.get("appareil")), f.get("type", ""), time.strftime("%Y-%m-%d", d), time.strftime("%H:%M:%S", d),
                        e.get("type"), e.get("app"), e.get("n"), ref])
    return "﻿" + s.getvalue()


class H(BaseHTTPRequestHandler):
    server_version = "suivi"

    def log_message(self, *a):
        pass

    def envoi(self, code, corps, genre="application/json; charset=utf-8", fichier=None):
        b = corps.encode("utf-8") if isinstance(corps, str) else json.dumps(corps, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", genre)
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        if fichier:
            self.send_header("Content-Disposition", 'attachment; filename="%s"' % fichier)
        self.end_headers()
        self.wfile.write(b)

    def route(self):
        p = self.path.split("?", 1)[0]
        return p[6:] if p.startswith("/suivi/") else p

    def autorise(self):
        return TEST or bool(self.headers.get("Tailscale-User-Login"))

    def do_GET(self):
        if not self.autorise():
            return self.envoi(403, {"ok": False})
        r = self.route()
        if r == "/stats":
            return self.envoi(200, stats())
        if r == "/export.csv":
            return self.envoi(200, export_csv(), "text/csv; charset=utf-8", "suivi-mes-sourates.csv")
        if r == "/reglages":
            return self.envoi(200, {})
        self.envoi(404, {"ok": False})

    def do_POST(self):
        origine = CFG.get("origine")
        if not self.autorise() or (origine and not TEST and self.headers.get("Origin") != origine):
            return self.envoi(403, {"ok": False})
        try:
            n = int(self.headers.get("Content-Length", 0))
            if not 0 < n <= MAX_CORPS or "application/json" not in self.headers.get("Content-Type", ""):
                return self.envoi(400, {"ok": False})
            corps = json.loads(self.rfile.read(n).decode("utf-8"))
            r = self.route()
            if r == "/evenements" and isinstance(corps, dict):
                return self.envoi(200, recevoir(corps))
            if r == "/nom" and isinstance(corps, dict):
                nom = texte(corps.get("nom"), 40).strip()
                with VERROU:
                    tous = appareils()
                    if nom and corps.get("id") in tous:
                        tous[corps["id"]]["nom"] = nom
                        ecrire_appareils(tous)
                        return self.envoi(200, {"ok": True})
        except (ValueError, UnicodeDecodeError, AttributeError, TypeError):
            pass
        self.envoi(400, {"ok": False})


class Serveur(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(CFG.get("port", 8769))
    Serveur(("127.0.0.1", port), H).serve_forever()
