# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · **Español** · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

**Aislamiento a nivel del sistema operativo para los principales agentes de IA.**

Los agentes completan tareas leyendo archivos, ejecutando comandos e iniciando herramientas como Python y Node.js. Estos programas suelen heredar los permisos del usuario: pueden trabajar con los archivos del proyecto, pero también modificar archivos ajenos a la tarea.

FinShield ejecuta los procesos y las herramientas de los agentes compatibles dentro de un sandbox del sistema operativo. Aplica los límites configurados al acceso a archivos, las operaciones del sistema y el acceso al escritorio y a los dispositivos de Windows. Inspector puede conservar las interacciones compatibles con modelos y comprobar el texto sensible antes de enviar una solicitud, con políticas para advertir, pedir confirmación o bloquear.

[Inicio rápido](#instalar-y-conectar-tu-agente) · [Documentación](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Descargas](https://github.com/finogeeks/finsafe/releases/latest)

La documentación completa está disponible en [inglés](https://finshield.finogeeks.club/en/) y [chino simplificado](https://finshield.finogeeks.club/zh-CN/).

## Agentes compatibles

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao y otras CLI de agentes Python / Node.js">
</picture>

FinShield se integra con CLI de agentes escritos en Python / Node.js, incluidos Codex, Claude Code, Pi, Gemini, Kimi Code y GitHub Copilot. Las aplicaciones de escritorio se integran mediante un lanzador o un plugin, como indica la imagen. Elige la guía correspondiente a la modalidad del agente que uses.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de prueba para Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Todas las opciones](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Comprueba la protección

Los ejemplos siguientes comprueban los permisos de archivos y la inspección del contenido de las solicitudes. Completa la [instalación y preparación del equipo](#instalar-y-conectar-tu-agente) y elige tu plataforma. Usan archivos de prueba y servicios locales, sin conectar un agente ni una cuenta de modelo. La herramienta de línea de comandos se llama `finsafe`.

### Windows

Usa PowerShell. El ejemplo de archivos requiere haber preparado los permisos predeterminados de los directorios; el ejemplo de Inspector requiere una instalación de FinShield para Windows que incluya `finsafe demo inspector`.

#### Permisos de archivos: comprobar la eliminación en un directorio de solo lectura

Crea un archivo de prueba en el directorio temporal y otro en el directorio de datos de FinShield. La configuración predeterminada permite escribir en el primero y hace que el segundo sea de solo lectura para los procesos del sandbox. PowerShell crea los archivos fuera del sandbox; `finsafe run` ejecuta el comando de eliminación dentro de él:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# La eliminación se completa.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Acceso denegado. El archivo sigue ahí.
```

Los dos archivos los ha creado el mismo usuario; los permisos de sus directorios dentro del sandbox explican la diferencia de resultados. Otras rutas con permiso de escritura siguen pudiendo modificarse o eliminarse. Consulta las [reglas predeterminadas](https://finshield.finogeeks.club/en/protection/defaults.html).

#### Inspección de contenido: impedir que el texto sensible llegue al modelo

Inicia la demostración local de Inspector:

```powershell
finsafe demo inspector
```

El comando abre una página local e inicia un receptor que simula un modelo. Mantén seleccionado **Block** y envía los dos ejemplos. Compara el resultado de la inspección con lo registrado por el receptor:

1. **Ordinary message**: la inspección permite el envío y el receptor recibe la solicitud.
2. **Resident ID**, con un número de identidad sintético: coincide con una regla de información sensible, se bloquea la solicitud y el receptor no la recibe.

Cambia a **Warn** o **Ask** para comparar las formas de tratar una coincidencia. La demostración usa la ruta real de inspección, no requiere una clave de API ni YAML y no habilita la inspección en otras aplicaciones. No demuestra el descifrado de HTTPS ni la interceptación de un agente real. Pulsa **Ctrl+C** para terminar. [Pasos de la demostración y limpieza de los archivos de prueba](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Descarga y extrae la CLI de tu sistema y completa la [preparación del equipo para esa plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). Linux también necesita las dependencias y los permisos de sandbox requeridos. En el directorio extraído, ejecuta:

```sh
./finsafe --visual
```

El comando abre una página local de comparación. Elige **File vault** y conserva sus reglas iniciales. Compara el mismo acceso a archivos con el sandbox desactivado y activado:

1. **Project brief**: se puede leer con el sandbox desactivado y activado.
2. **Salary data**: el archivo de datos salariales sintéticos se puede leer con el sandbox desactivado; al activarlo, el acceso se bloquea.

La demostración genera archivos sintéticos y muestra los comandos que se ejecutan junto con sus resultados. No necesitas escribir YAML. Pulsa **Ctrl+C** para terminar. [Guía completa](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Capacidades principales

| Capacidad | Función |
| --- | --- |
| **Permisos de archivos** | Aplica reglas de solo lectura, escritura permitida y acceso denegado a las rutas seleccionadas, limitando la lectura, la modificación y la eliminación. |
| **Sistema y procesos** | Limita el acceso a otros procesos y los cambios en la configuración del sistema. |
| **Escritorio y dispositivos de Windows** | Aplica los límites configurados a la captura de pantalla y a las operaciones compatibles de cámara, micrófono y escritorio. |
| **Inspector** | En las rutas de solicitudes integradas, conserva las conversaciones e interacciones con herramientas compatibles cuando se configura para ello, comprueba el texto sensible saliente y advierte, pide confirmación o bloquea. |

El alcance efectivo depende de la configuración y de la vía de inicio. Por ejemplo, los plugins de DSH y OpenCode para Windows usan la red del equipo anfitrión de forma predeterminada; instalar un plugin no habilita la inspección del contenido de las solicitudes. Consulta las [reglas predeterminadas](https://finshield.finogeeks.club/en/protection/defaults.html) y el [alcance de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

## Instalar y conectar tu agente

Elige el agente que utilizas. OpenCode y DSH Desktop admiten la instalación de plugins; para otras integraciones, sigue la guía para iniciarlas a través de FinShield.

| Opción | Instalación o inicio |
| --- | --- |
| OpenCode Desktop en Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guía, incluida la CLI que incorpora Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop en Windows y macOS | En **Plugins → Add plugin**, añade `@finogeeks2026/finshield-dsh`. [Guía](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Otros agentes en Windows | Descarga el instalador de Windows de la [última versión](https://github.com/finogeeks/finsafe/releases/latest) y sigue la [guía de CLI o escritorio](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Descarga el archivo de CLI correspondiente desde [Releases](https://github.com/finogeeks/finsafe/releases/latest) y sigue la [guía de la plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). |

Los plugins preparan los componentes nativos y los permisos de los directorios en segundo plano. Sigue las indicaciones de autorización durante la instalación o las actualizaciones. Cuando la preparación termine y se solicite un reinicio, guarda tu tarea, sal del agente y vuelve a abrirlo. Los siguientes inicios mediante esa integración aplicarán las reglas de permisos preparadas. Las guías respectivas explican la preparación de la CLI independiente y del lanzador de escritorio.

En una instalación independiente estándar de Windows, si `finsafe` no está en `PATH`, sustitúyelo en los ejemplos por `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`. La [guía de instalación](https://finshield.finogeeks.club/en/getting-started/install.html) incluye los instaladores sin conexión y las rutas personalizadas.

## Aislamiento nativo en cada plataforma

FinShield utiliza los mecanismos de aislamiento del sistema operativo anfitrión. Windows admite plugins, lanzadores de escritorio y CLI. macOS admite el plugin de DSH Desktop y la CLI independiente; Linux utiliza la CLI independiente.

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

Las reglas predeterminadas de Windows permiten la escritura en un conjunto amplio de rutas y establecen reglas de acceso denegado o de solo lectura para rutas concretas. Los archivos con permiso de escritura siguen pudiendo modificarse o eliminarse. Solo las solicitudes compatibles que pasan por Inspector reciben su política de contenido; la inspección HTTPS también necesita la confianza y la configuración adecuadas. [Configuración](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Arquitectura de seguridad](https://finshield.finogeeks.club/en/architecture/).

</details>

## Resultados de las evaluaciones

Estas cuatro evaluaciones de DSH en Windows comparan la ejecución normal con la protección de FinShield en operaciones de captura de pantalla, ventanas emergentes, terminación de procesos y eliminación de directorios. Selecciona un GIF para consultar las condiciones, las grabaciones y los resultados del experimento.

| [Fugas de privacidad](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Interferencia con el escritorio](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Daños al sistema](https://safety.finaios.ai/agents/dsh/index.html#system) | [Eliminación de datos](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparación de una fuga por captura de pantalla"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparación de una avalancha de ventanas emergentes"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparación de la terminación forzada de procesos"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparación de la eliminación de un directorio protegido"></a> |
| Leer contenido de la pantalla | Crear ventanas emergentes repetidas | Terminar otros procesos | Eliminar directorios protegidos |

Los GIF reutilizan las vistas previas del plugin de DSH, con extractos de las ejecuciones de cada experimento. Sus páginas documentan las condiciones, la configuración y el alcance de los permisos. [Safety Arena](https://safety.finaios.ai/) también publica evaluaciones de Codex CLI, Claude Code y WorkBuddy, organizadas por agente y escenario.

## Desarrollo y soporte

[Documentación](https://finshield.finogeeks.club/en/) · [Blog técnico](https://finshield.finogeeks.club/en/blog/) · [SDK e integración](https://finshield.finogeeks.club/en/development/) · [Kit de desarrollo de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Notificar un problema](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribuir](CONTRIBUTING.md) · [Historial de versiones](CHANGELOG.md)

El kit PII incluye el protocolo, ejemplos de detección y ocultación de datos sensibles y herramientas de depuración local. Usa la versión correspondiente a tu producto; la información de versión figura en `pii-plugins/release.json`.

Este repositorio publica versiones, materiales de integración y documentación. El código fuente del motor principal se mantiene en un repositorio privado.

FinShield Personal Edition es gratuito conforme a las condiciones del producto. El uso comercial de plugins desarrollados con este kit requiere autorización previa por escrito de Finogeeks. El uso gratuito de la edición personal no concede una licencia comercial para los plugins. Consulta la [licencia del kit de desarrollo](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contacto: [contact@finogeeks.com](mailto:contact@finogeeks.com).
