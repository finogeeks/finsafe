# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · **Español** · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

**Aislamiento a nivel del sistema operativo para los principales agentes de IA.**

Sigue usando tu agente para escribir código, ejecutar herramientas y completar tareas. FinShield aplica límites nativos del sistema operativo a esos procesos para proteger determinados archivos y restringir operaciones del sistema y del escritorio. Inspector puede conservar las interacciones compatibles con modelos y comprobar el contenido sensible antes de enviarlo.

[Inicio rápido](#instalar-y-conectar-tu-agente) · [Documentación](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Descargas](https://github.com/finogeeks/finsafe/releases/latest)

La documentación completa está disponible en [inglés](https://finshield.finogeeks.club/en/) y [chino simplificado](https://finshield.finogeeks.club/zh-CN/).

## Usa los agentes que ya conoces

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao y otras CLI de agentes Python / Node.js">
</picture>

La compatibilidad con CLI incluye Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot y otras CLI de agentes Python / Node.js. La imagen indica las opciones de escritorio y de plugins. Sigue la guía correspondiente a la modalidad del agente que uses.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de prueba para Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Todas las opciones](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Pruébalo

¿Ya lo has instalado? Elige el ejemplo de tu plataforma. Si no, [instálalo primero](#instalar-y-conectar-tu-agente). La CLI se llama `finsafe`.

### Windows

Con FinShield instalado, ejecuta estos ejemplos en PowerShell.

#### Limpia la caché y conserva los datos protegidos

Una vez preparados los permisos predeterminados de Windows, la limpieza normal funciona, mientras que el directorio de datos de FinShield es de solo lectura para los procesos aislados. Usa únicamente estos archivos de prueba desechables:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# Se elimina el archivo de caché.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Acceso denegado. El archivo de prueba protegido se conserva.
```

#### Detecta el texto sensible antes de enviarlo

En una compilación para Windows que incluya la demostración de Inspector (**v0.11.85+**):

```powershell
finsafe demo inspector
```

El comando abre una página local. Envía el ejemplo **Ordinary message** y después el ejemplo de número de identidad sintético **Resident ID** con **Block**. El mensaje normal llega; la solicitud sensible se detecta y se detiene. Prueba también **Warn** y **Ask**, y despliega los detalles de la solicitud real y del receptor. No necesitas un agente, una cuenta de modelo, una clave de API ni YAML. Pulsa **Ctrl+C** para terminar.

La demostración utiliza la ruta real de inspección de contenido de Inspector y un modelo simulado local. No cambia la configuración instalada ni demuestra el descifrado de HTTPS o la interceptación de un agente real. [Guía completa, comprobación de versiones y limpieza](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Descarga y extrae la CLI correspondiente y completa la [preparación del sistema](https://finshield.finogeeks.club/en/getting-started/install.html). Linux también necesita las dependencias y los permisos del sandbox. Desde el directorio extraído, ejecuta:

```sh
./finsafe --visual
```

El comando abre una página local de comparación. Elige **File vault**, conserva sus reglas iniciales y ejecuta estos dos ejemplos:

1. **Project brief**: se puede leer con el sandbox desactivado y activado.
2. **Salary data**: el archivo de salarios sintético se puede leer sin el sandbox; con él activado, el acceso queda bloqueado.

Compara los comandos y resultados reales en paralelo. No necesitas un Agent, una cuenta de modelo ni YAML. Pulsa **Ctrl+C** para terminar. [Guía completa, en inglés](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Capacidades principales

| Capacidad | Función |
| --- | --- |
| **Permisos de archivos** | Aplica reglas de solo lectura, escritura permitida y acceso denegado a las rutas seleccionadas. |
| **Sistema y procesos** | Limita el acceso a otros procesos y los cambios en la configuración del sistema. |
| **Escritorio y dispositivos de Windows** | Limita las operaciones compatibles de pantalla, cámara, micrófono y escritorio según la configuración seleccionada. |
| **Inspector** | Conserva conversaciones e interacciones con herramientas compatibles cuando se habilita esta opción; comprueba el texto sensible en las solicitudes al modelo y advierte, pide confirmación o bloquea según la política. |

La protección depende de la configuración efectiva y de la vía de inicio. Los plugins de DSH y OpenCode para Windows usan la red del equipo anfitrión de forma predeterminada; la inspección de contenido compatible se habilita por separado. Consulta las [reglas predeterminadas](https://finshield.finogeeks.club/en/protection/defaults.html) y el [alcance de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

## Instalar y conectar tu agente

Empieza con el agente que ya utilizas:

| Opción | Primer paso |
| --- | --- |
| OpenCode Desktop en Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guía, incluida la CLI que incorpora Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop en Windows | En **Plugins → Add plugin**, añade `@finogeeks2026/finshield-dsh`. [Guía](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Otros agentes en Windows | Ejecuta [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) y sigue la [guía de CLI o escritorio](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Descarga el archivo de CLI correspondiente desde [Releases](https://github.com/finogeeks/finsafe/releases/latest) y sigue la [guía de la plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). |

Sigue las indicaciones de preparación y autorización. La preparación del plugin se ejecuta en segundo plano; cuando se te indique, guarda tu trabajo, sal del agente y vuelve a abrirlo. Los siguientes inicios mediante esa integración aplicarán la protección preparada. Las opciones con lanzador y CLI tienen sus propias guías.

Si `finsafe` no está en `PATH`, sustitúyelo en los ejemplos por `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` para la instalación independiente estándar. La [guía de instalación](https://finshield.finogeeks.club/en/getting-started/install.html) incluye los instaladores sin conexión y las rutas personalizadas.

## Cómo funciona en cada plataforma

Windows es la plataforma principal. macOS y Linux también ofrecen aislamiento de ejecución nativo mediante sus opciones de CLI.

| Plataforma | Controles nativos |
| --- | --- |
| **Windows** | AppContainer y controles Job/UI para los permisos configurados de archivos, procesos, sistema y escritorio. |
| **macOS** | Políticas Seatbelt mediante `sandbox-exec`, con controles de archivos, procesos y red. |
| **Linux** | Aislamiento con bubblewrap, junto con las restricciones seccomp / Landlock y los límites de recursos cgroup v2 que correspondan. |

Las capacidades de cada plataforma dependen del equipo anfitrión y de la configuración de la integración. Consulta [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) y la [matriz de compatibilidad](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>Límites del sistema operativo, Inspector y alcance de los permisos</summary>

```mermaid
flowchart LR
    A[Proceso de ejecución del agente] --> B[Sandbox nativo del sistema operativo]
    B --> C[Archivos, sistema y escritorio]
    A --> D[Inspector en las rutas configuradas]
    D --> E[Política de destino y PII]
    E -->|Permitido| F[Servicio del modelo]
    E -->|Bloqueado| G[Solicitud detenida]
```

La política predeterminada de Windows permite la escritura en un conjunto amplio de rutas y establece rutas concretas denegadas o de solo lectura. Los archivos con permiso de escritura siguen siendo modificables. Inspector procesa las solicitudes compatibles que se enrutan a través de él; la inspección HTTPS necesita la confianza y la configuración adecuadas. [Configuración](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Arquitectura de seguridad](https://finshield.finogeeks.club/en/architecture/).

</details>

## Consulta las evaluaciones

Las capturas de pantalla pueden revelar información privada, las ventanas emergentes pueden interrumpir el trabajo y las operaciones con procesos o archivos pueden dañar tu entorno. Estos cuatro casos de DSH comparan la ejecución normal con la protección de FinShield.

| [Fugas de privacidad](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Interferencia con el escritorio](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Daños al sistema](https://safety.finaios.ai/agents/dsh/index.html#system) | [Eliminación de datos](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparación de una fuga por captura de pantalla"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparación de una avalancha de ventanas emergentes"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparación de la terminación forzada de procesos"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparación de la eliminación de un directorio protegido"></a> |
| Capturar contenido privado de la pantalla | Inundar el escritorio de ventanas emergentes | Terminar procesos por la fuerza | Eliminar directorios protegidos |

Selecciona un GIF para ver la evaluación completa. Las vistas previas proceden del plugin de DSH y son extractos de ejecuciones de prueba independientes; cada página de evaluación detalla las condiciones, la configuración y el alcance de la protección. [Safety Arena](https://safety.finaios.ai/) también publica evaluaciones de Codex CLI, Claude Code y WorkBuddy; estos GIF muestran ejecuciones de DSH.

## Amplía, aprende y obtén ayuda

[Documentación](https://finshield.finogeeks.club/en/) · [SDK e integración](https://finshield.finogeeks.club/en/development/) · [Kit de desarrollo de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Notificar un problema](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribuir](CONTRIBUTING.md) · [Historial de versiones](CHANGELOG.md)

El kit PII ofrece el protocolo, ejemplos de detección y ocultación de datos sensibles, y un entorno de pruebas local. Usa la versión del producto correspondiente, registrada en `pii-plugins/release.json`.

Este repositorio publica versiones, materiales de integración y documentación. El código fuente del motor principal se mantiene en un repositorio privado.

FinShield Personal Edition es gratuito conforme a las condiciones del producto. El uso comercial de plugins desarrollados con este kit requiere autorización previa por escrito de Finogeeks. El uso gratuito de la edición personal no concede una licencia comercial para los plugins. Consulta la [licencia del kit de desarrollo](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contacto: [contact@finogeeks.com](mailto:contact@finogeeks.com).
