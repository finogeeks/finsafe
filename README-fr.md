# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · **Français** · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

**Un bac à sable au niveau du système d’exploitation pour les principaux agents d’IA.**

Pour accomplir leurs tâches, les agents lisent des fichiers, exécutent des commandes et lancent des outils comme Python et Node.js. Ces programmes héritent généralement des permissions de votre compte : ils peuvent travailler sur les fichiers du projet, mais aussi modifier des fichiers sans rapport avec la tâche.

FinShield exécute les processus et les outils des agents pris en charge dans un bac à sable du système d’exploitation. Il applique les limites configurées à l’accès aux fichiers, aux opérations système et à l’accès au bureau et aux périphériques Windows. Inspector peut conserver les interactions prises en charge avec les modèles et vérifier le texte sensible avant l’envoi d’une requête, avec des politiques permettant d’avertir, de demander confirmation ou de bloquer.

[Démarrage rapide](#installer-et-connecter-votre-agent) · [Documentation](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Téléchargements](https://github.com/finogeeks/finsafe/releases/latest)

La documentation complète est disponible en [anglais](https://finshield.finogeeks.club/en/) et en [chinois simplifié](https://finshield.finogeeks.club/zh-CN/).

## Agents pris en charge

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao et d’autres CLI d’agents Python / Node.js">
</picture>

FinShield s’intègre aux CLI d’agents écrits en Python / Node.js, dont Codex, Claude Code, Pi, Gemini, Kimi Code et GitHub Copilot. Les applications de bureau utilisent un lanceur ou un plugin, comme indiqué dans l’image. Choisissez le guide correspondant à la forme de l’agent que vous utilisez.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de test Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Tous les modes d’intégration](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Tester la protection

Les exemples suivants vérifient les permissions des fichiers et l’inspection du contenu des requêtes. Effectuez [l’installation et la préparation de l’hôte](#installer-et-connecter-votre-agent), puis choisissez votre plateforme. Ils utilisent des fichiers de test et des services locaux, sans connecter d’agent ni de compte de modèle. L’outil en ligne de commande se nomme `finsafe`.

### Windows

Utilisez PowerShell. L’exemple de fichiers nécessite la préparation des permissions par défaut des répertoires ; l’exemple Inspector nécessite une installation de FinShield pour Windows comprenant `finsafe demo inspector`.

#### Permissions des fichiers : tester la suppression dans un répertoire en lecture seule

Créez un fichier de test dans le répertoire temporaire et un autre dans le répertoire de données de FinShield. La configuration par défaut autorise l’écriture dans le premier et rend le second accessible en lecture seule aux processus du bac à sable. PowerShell crée les fichiers hors du bac à sable ; `finsafe run` y exécute la commande de suppression :

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# La suppression réussit.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Accès refusé. Le fichier est toujours présent.
```

Les deux fichiers ont été créés par le même utilisateur ; les permissions de leurs répertoires dans le bac à sable expliquent la différence de résultat. Les autres chemins accessibles en écriture peuvent toujours être modifiés ou supprimés. Consultez les [règles par défaut](https://finshield.finogeeks.club/en/protection/defaults.html).

#### Inspection du contenu : bloquer le texte sensible avant qu’il atteigne un modèle

Démarrez la démonstration locale d’Inspector :

```powershell
finsafe demo inspector
```

La commande ouvre une page locale et démarre un récepteur simulant un modèle. Gardez **Block** sélectionné et envoyez les deux exemples prédéfinis. Comparez le résultat de l’inspection aux observations du récepteur :

1. **Ordinary message** : l’inspection autorise l’envoi et le récepteur reçoit la requête.
2. **Resident ID**, avec un numéro d’identité synthétique : une règle de données sensibles correspond au texte, la requête est bloquée et le récepteur ne la reçoit pas.

Passez à **Warn** ou **Ask** pour comparer les modes de traitement. La démonstration utilise le véritable chemin d’inspection, ne nécessite ni clé API ni YAML et n’active pas l’inspection dans les autres applications. Elle ne démontre ni le déchiffrement HTTPS ni l’interception d’un agent réel. Appuyez sur **Ctrl+C** pour arrêter. [Procédure et nettoyage des fichiers de test](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Téléchargez et extrayez la CLI de votre système, puis effectuez la [préparation de l’hôte pour cette plateforme](https://finshield.finogeeks.club/en/getting-started/install.html). Linux nécessite aussi les dépendances et permissions requises pour le bac à sable. Dans le répertoire extrait, exécutez :

```sh
./finsafe --visual
```

La commande ouvre une page locale de comparaison. Choisissez **File vault** et conservez ses règles initiales. Comparez le même accès aux fichiers avec le bac à sable désactivé puis activé :

1. **Project brief** : le fichier reste lisible avec le bac à sable désactivé et activé.
2. **Salary data** : le fichier de salaires fictifs est lisible avec le bac à sable désactivé ; son accès est bloqué lorsqu’il est activé.

La démonstration génère des fichiers fictifs et affiche les commandes réellement exécutées avec leurs résultats. Aucun YAML rédigé à la main n’est nécessaire. Appuyez sur **Ctrl+C** pour arrêter. [Guide complet](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Fonctionnalités principales

| Fonction | Rôle |
| --- | --- |
| **Permissions des fichiers** | Applique aux chemins sélectionnés des règles de lecture seule, d’écriture autorisée et d’accès refusé, limitant la lecture, la modification et la suppression. |
| **Système et processus** | Limite l’accès aux autres processus et les modifications des paramètres du système. |
| **Bureau et périphériques Windows** | Applique les limites configurées aux opérations prises en charge de capture d’écran, de caméra, de microphone et de bureau. |
| **Inspector** | Sur les chemins de requêtes intégrés, conserve les conversations et les interactions avec les outils prises en charge si cette option est configurée, vérifie le texte sensible sortant et avertit, demande confirmation ou bloque. |

La portée effective dépend de la configuration et du mode de lancement. Par exemple, les plugins DSH et OpenCode pour Windows utilisent le réseau de l’hôte par défaut ; l’installation d’un plugin n’active pas l’inspection du contenu des requêtes. Consultez les [règles par défaut](https://finshield.finogeeks.club/en/protection/defaults.html) et la [portée de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

## Installer et connecter votre agent

Choisissez l’agent que vous utilisez. OpenCode et DSH Desktop permettent l’installation de plugins ; pour les autres intégrations, suivez le guide afin de les lancer via FinShield.

| Mode | Installation ou lancement |
| --- | --- |
| OpenCode Desktop sous Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guide, avec la CLI intégrée à Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop sous Windows et macOS | Dans **Plugins → Add plugin**, ajoutez `@finogeeks2026/finshield-dsh`. [Guide](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Autres agents sous Windows | Téléchargez le programme d’installation Windows depuis la [dernière version](https://github.com/finogeeks/finsafe/releases/latest), puis suivez le [guide CLI ou bureau](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Téléchargez l’archive CLI correspondante depuis [Releases](https://github.com/finogeeks/finsafe/releases/latest) et suivez le [guide de la plateforme](https://finshield.finogeeks.club/en/getting-started/install.html). |

Les plugins préparent les composants natifs et les permissions des répertoires en arrière-plan. Suivez les demandes d’autorisation pendant l’installation ou les mises à jour. Lorsque la préparation est terminée et qu’un redémarrage est demandé, enregistrez votre tâche, quittez l’agent et rouvrez-le. Les lancements suivants via cette intégration appliquent les règles de permissions préparées. La préparation de la CLI autonome et du lanceur de bureau est décrite dans leurs guides respectifs.

Dans une installation autonome standard de Windows, si `finsafe` n’est pas dans `PATH`, remplacez-le dans les exemples par `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`. Les programmes d’installation hors ligne et les chemins personnalisés sont décrits dans le [guide d’installation](https://finshield.finogeeks.club/en/getting-started/install.html).

## Isolation native sur chaque plateforme

FinShield utilise les mécanismes d’isolation du système d’exploitation hôte. Windows prend en charge les plugins, les lanceurs de bureau et la CLI. macOS prend en charge le plugin DSH Desktop et la CLI autonome ; Linux utilise la CLI autonome.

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

Les règles Windows par défaut autorisent largement l’écriture dans le système de fichiers, avec des règles d’accès refusé ou de lecture seule pour certains chemins. Les fichiers accessibles en écriture peuvent toujours être modifiés ou supprimés. Seules les requêtes prises en charge qui passent par Inspector sont soumises à sa politique de contenu ; l’inspection HTTPS nécessite aussi la confiance et la configuration appropriées. [Configuration](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Architecture de sécurité](https://finshield.finogeeks.club/en/architecture/).

</details>

## Résultats des évaluations

Ces quatre évaluations DSH sous Windows comparent l’exécution normale à la protection de FinShield pour la capture d’écran, les fenêtres surgissantes, l’arrêt de processus et la suppression de répertoires. Sélectionnez un GIF pour consulter les conditions, les enregistrements et les résultats de l’expérience.

| [Fuites de données privées](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Perturbation du bureau](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Dommages au système](https://safety.finaios.ai/agents/dsh/index.html#system) | [Suppression de données](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparaison d’une fuite par capture d’écran"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparaison d’une avalanche de fenêtres surgissantes"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparaison d’un arrêt forcé de processus"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparaison de la suppression d’un répertoire protégé"></a> |
| Lire le contenu de l’écran | Créer des fenêtres surgissantes répétées | Arrêter d’autres processus | Supprimer des répertoires protégés |

Les GIF reprennent les aperçus du plugin DSH, avec des extraits des exécutions de chaque expérience. Leurs pages documentent les conditions, la configuration et la portée des permissions. [Safety Arena](https://safety.finaios.ai/) publie également des évaluations de Codex CLI, Claude Code et WorkBuddy, classées par agent et par scénario.

## Développement et assistance

[Documentation](https://finshield.finogeeks.club/en/) · [Blog technique](https://finshield.finogeeks.club/en/blog/) · [SDK et intégration](https://finshield.finogeeks.club/en/development/) · [Kit de développement de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Signaler un problème](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribuer](CONTRIBUTING.md) · [Historique des versions](CHANGELOG.md)

Le kit PII comprend le protocole, des exemples de détection et de masquage des données sensibles, ainsi que des outils de débogage locaux. Utilisez la version correspondant à votre produit ; les informations de version figurent dans `pii-plugins/release.json`.

Ce dépôt publie les versions, les ressources d’intégration et la documentation. Le code source du moteur principal est conservé dans un dépôt privé.

FinShield Personal Edition est gratuit selon les conditions du produit. L’utilisation commerciale de plugins développés avec ce kit exige l’autorisation écrite préalable de Finogeeks. La gratuité de l’édition personnelle n’accorde pas de licence commerciale pour les plugins. Consultez la [licence du kit de développement](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contact : [contact@finogeeks.com](mailto:contact@finogeeks.com).
