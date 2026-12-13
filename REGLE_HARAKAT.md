# RÈGLE PERMANENTE OBLIGATOIRE : HARAKÂT (تَشْكِيل) PARTOUT EN ARABE

**Applicable à TOUS les administrateurs et agents (Perplexity, Claude, GPT, Gemini/Antigravity, Mistral) sur `KAMKAMSSOSS/mes-sourates`.**

## Règle non négociable
1. **Tout texte arabe destiné à être lu ou affiché à l'utilisatrice** (titres, boutons, consignes, mots de vocabulaire, phrases, dialogues, rappels, invocations) **DOIT porter ses harakât complètes** (فَتْحَة، ضَمَّة، كَسْرَة، سُكُون، شَدَّة، تَنْوِين).
2. **Pourquoi :** l'utilisatrice (65 ans, dyslexique, niveau A1, vue diminuée) a besoin des voyelles courtes pour déchiffrer l'arabe sans blocage.
3. **Seules exceptions autorisées :**
   - Les expressions régulières et tables de normalisation (`norm()`).
   - Le 1ᵉʳ élément brut des paires `['mot_brut', 'مُشَكَّل', ...]` dans `arabe.js` (qui conserve la forme vocalisée en 2ᵉ élément).
   - Les données externes Tanzil (`coran-data.js`) et traductions non arabes (`trad-*.js`).

## Contrôle automatique bloquant
Avant **chaque** commit / PR / déploiement :
```powershell
& "$env:LOCALAPPDATA\Programs\python312\python.exe" -B verifier-harakat.py .
```
- Code de sortie `0` obligatoire (`OK HARAKAT : 0 mot arabe affiche sans harakat.`).
- Ce contrôle est également appelé automatiquement par `E:\Mes-Sourates\scripts\Mettre-A-Jour-Sourates.ps1` avant toute publication sur `E:\Mes-Sourates\site\` : **un oubli de harakât bloque le déploiement.**
