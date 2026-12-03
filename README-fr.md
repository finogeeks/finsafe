# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · **Français** · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

**Un bac à sable au niveau du système d’exploitation pour les principaux agents d’IA.**

Continuez à utiliser votre agent pour écrire du code, exécuter des outils et accomplir vos tâches. FinShield applique les limites natives du système d’exploitation à ces processus pour protéger certains fichiers et restreindre les opérations sur le système et le bureau. Inspector peut conserver les interactions prises en charge avec les modèles et vérifier le contenu sensible avant son envoi.

[Démarrage rapide](#installer-et-connecter-votre-agent) · [Documentation](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Téléchargements](https://github.com/finogeeks/finsafe/releases/latest)

La documentation complète est disponible en [anglais](https://finshield.finogeeks.club/en/) et en [chinois simplifié](https://finshield.finogeeks.club/zh-CN/).

## Retrouvez les agents que vous utilisez déjà

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao et d’autres CLI d’agents Python / Node.js">
</picture>

La prise en charge des CLI comprend Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot et d’autres CLI d’agents Python / Node.js. L’image indique les modes d’intégration pour les applications de bureau et les plugins. Suivez le guide correspondant à la forme de l’agent que vous utilisez.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de test Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Tous les modes d’intégration](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Essayez vous-même

Déjà installé ? Choisissez l’exemple correspondant à votre plateforme. Sinon, [commencez par l’installation](#installer-et-connecter-votre-agent). La CLI se nomme `finsafe`.

### Windows

Une fois FinShield installé, exécutez ces exemples dans PowerShell.

#### Nettoyez le cache, conservez les données protégées

Une fois les autorisations Windows par défaut préparées, le nettoyage normal fonctionne, tandis que le répertoire de données de FinShield est en lecture seule pour les processus isolés. Utilisez uniquement ces fichiers de test jetables :

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# Le fichier de cache est supprimé.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Accès refusé. Le fichier de test protégé est conservé.
```

#### Repérez le texte sensible avant son envoi

Avec une version Windows comprenant la démonstration Inspector (**v0.11.85+**) :

```powershell
finsafe demo inspector
```

La commande ouvre une page locale. Envoyez le message prédéfini **Ordinary message**, puis l’exemple de numéro d’identité synthétique **Resident ID** avec **Block**. Le message ordinaire arrive ; la requête sensible est détectée et arrêtée. Essayez aussi **Warn** et **Ask**, puis développez les détails de la requête réelle et du récepteur. Aucun agent, compte de modèle, clé API ou YAML n’est nécessaire. Appuyez sur **Ctrl+C** pour arrêter.

La démonstration utilise le véritable chemin d’inspection de contenu d’Inspector et un modèle simulé local. Elle ne modifie pas les paramètres installés et ne démontre ni le déchiffrement HTTPS ni l’interception d’un agent réel. [Parcours complet, vérification des versions et nettoyage](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Téléchargez et extrayez la CLI adaptée, puis effectuez la [préparation du système](https://finshield.finogeeks.club/en/getting-started/install.html). Linux nécessite aussi les dépendances et permissions du bac à sable. Depuis le dossier extrait, lancez :

```sh
./finsafe --visual
```

La commande ouvre une page locale de comparaison. Choisissez **File vault**, gardez ses règles initiales et lancez ces deux exemples :

1. **Project brief** : le fichier reste lisible avec le bac à sable désactivé ou activé.
2. **Salary data** : le fichier de salaires fictifs est lisible sans bac à sable ; son accès est bloqué avec celui-ci activé.

Comparez côte à côte les commandes et résultats réels. Aucun Agent, compte de modèle ou YAML n’est nécessaire. Appuyez sur **Ctrl+C** pour arrêter. [Guide complet, en anglais](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Fonctionnalités principales

| Fonction | Rôle |
| --- | --- |
| **Permissions des fichiers** | Applique aux chemins sélectionnés des règles de lecture seule, d’écriture autorisée et d’accès refusé. |
| **Système et processus** | Limite l’accès aux autres processus et les modifications des paramètres du système. |
| **Bureau et périphériques Windows** | Limite les opérations prises en charge sur l’écran, la caméra, le microphone et le bureau selon la configuration choisie. |
| **Inspector** | Conserve les conversations et les interactions avec les outils prises en charge lorsque cette option est activée ; vérifie le texte sensible des requêtes aux modèles et avertit, demande confirmation ou bloque selon la politique. |

La protection dépend de la configuration effective et du mode de lancement. Les plugins DSH et OpenCode pour Windows utilisent le réseau de l’hôte par défaut ; l’inspection de contenu prise en charge doit être activée séparément. Consultez les [règles par défaut](https://finshield.finogeeks.club/en/protection/defaults.html) et la [portée de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

## Installer et connecter votre agent

Commencez avec l’agent que vous utilisez déjà :

| Mode | Première étape |
| --- | --- |
| OpenCode Desktop sous Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guide, avec la CLI intégrée à Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop sous Windows | Dans **Plugins → Add plugin**, ajoutez `@finogeeks2026/finshield-dsh`. [Guide](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Autres agents sous Windows | Exécutez [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd), puis suivez le [guide CLI ou bureau](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Téléchargez l’archive CLI correspondante depuis [Releases](https://github.com/finogeeks/finsafe/releases/latest) et suivez le [guide de la plateforme](https://finshield.finogeeks.club/en/getting-started/install.html). |

Suivez les indications de préparation et d’autorisation. La préparation du plugin s’effectue en arrière-plan ; lorsque vous y êtes invité, enregistrez votre travail, quittez l’agent et rouvrez-le. Les lancements suivants via cette intégration appliquent la protection préparée. Les modes avec lanceur et CLI suivent leurs propres guides.

Si `finsafe` n’est pas dans `PATH`, remplacez-le dans les exemples par `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` pour l’installation autonome standard. Les programmes d’installation hors ligne et les chemins personnalisés sont décrits dans le [guide d’installation](https://finshield.finogeeks.club/en/getting-started/install.html).

## Fonctionnement selon la plateforme

Windows est la plateforme principale. macOS et Linux proposent également une isolation d’exécution native via leurs modes CLI.

| Plateforme | Contrôles natifs |
| --- | --- |
| **Windows** | AppContainer et contrôles Job/UI pour les autorisations configurées sur les fichiers, les processus, le système et le bureau. |
| **macOS** | Politiques Seatbelt via `sandbox-exec`, avec des contrôles sur les fichiers, les processus et le réseau. |
| **Linux** | Isolation avec bubblewrap, complétée par les restrictions seccomp / Landlock et les limites de ressources cgroup v2 applicables. |

Les capacités de chaque plateforme dépendent de l’hôte et du mode d’intégration configuré. Consultez [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) et la [matrice de compatibilité](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>Limites du système d’exploitation, Inspector et portée des autorisations</summary>

```mermaid
flowchart LR
    A[Processus exécuté par l’agent] --> B[Sandbox natif du système]
    B --> C[Fichiers, système et bureau]
    A --> D[Inspector sur les chemins configurés]
    D --> E[Politique de destination et PII]
    E -->|Autorisé| F[Service du modèle]
    E -->|Bloqué| G[Requête arrêtée]
```

La politique Windows par défaut autorise largement l’écriture dans le système de fichiers, avec des chemins précis interdits ou en lecture seule. Les fichiers accessibles en écriture restent modifiables. Inspector traite les requêtes compatibles qui lui sont acheminées ; l’inspection HTTPS nécessite la confiance et la configuration appropriées. [Configuration](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Architecture de sécurité](https://finshield.finogeeks.club/en/architecture/).

</details>

## Consultez les évaluations

Les captures d’écran peuvent révéler des informations privées, les fenêtres surgissantes peuvent perturber le travail et les opérations sur les processus ou les fichiers peuvent endommager votre environnement. Ces quatre cas DSH comparent l’exécution normale à la protection de FinShield.

| [Fuites de données privées](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Perturbation du bureau](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Dommages au système](https://safety.finaios.ai/agents/dsh/index.html#system) | [Suppression de données](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparaison d’une fuite par capture d’écran"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparaison d’une avalanche de fenêtres surgissantes"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparaison d’un arrêt forcé de processus"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparaison de la suppression d’un répertoire protégé"></a> |
| Capturer le contenu privé de l’écran | Inonder le bureau de fenêtres surgissantes | Arrêter des processus de force | Supprimer des répertoires protégés |

Sélectionnez un GIF pour consulter l’évaluation complète. Ces aperçus proviennent du plugin DSH et présentent des extraits d’essais distincts ; chaque page d’évaluation précise les conditions, la configuration et la portée de la protection. [Safety Arena](https://safety.finaios.ai/) publie également des évaluations de Codex CLI, Claude Code et WorkBuddy ; ces GIF montrent des essais DSH.

## Étendre, apprendre et obtenir de l’aide

[Documentation](https://finshield.finogeeks.club/en/) · [SDK et intégration](https://finshield.finogeeks.club/en/development/) · [Kit de développement de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Signaler un problème](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribuer](CONTRIBUTING.md) · [Historique des versions](CHANGELOG.md)

Le kit PII fournit le protocole, des exemples de détection et de masquage des données sensibles, ainsi qu’un environnement de test local. Utilisez la version du produit correspondante indiquée dans `pii-plugins/release.json`.

Ce dépôt publie les versions, les ressources d’intégration et la documentation. Le code source du moteur principal est conservé dans un dépôt privé.

FinShield Personal Edition est gratuit selon les conditions du produit. L’utilisation commerciale de plugins développés avec ce kit exige l’autorisation écrite préalable de Finogeeks. La gratuité de l’édition personnelle n’accorde pas de licence commerciale pour les plugins. Consultez la [licence du kit de développement](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contact : [contact@finogeeks.com](mailto:contact@finogeeks.com).
