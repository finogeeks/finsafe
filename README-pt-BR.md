# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · **Português (Brasil)** · [日本語](README-ja.md) · [한국어](README-ko.md)

**Sandbox no nível do sistema operacional para os principais agentes de IA.**

Continue usando seu agente para escrever código, executar ferramentas e concluir tarefas. O FinShield aplica os mecanismos nativos do sistema operacional a esses processos para proteger arquivos selecionados e restringir operações no sistema e na área de trabalho. O Inspector pode reter interações compatíveis com modelos e verificar conteúdo sensível antes do envio.

[Início rápido](#install-and-connect-your-agent) · [Documentação](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Download](https://github.com/finogeeks/finsafe/releases/latest)

A documentação completa está disponível em [inglês](https://finshield.finogeeks.club/en/) e [chinês simplificado](https://finshield.finogeeks.club/zh-CN/).

## Use os agentes que você já conhece

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao e outras CLIs de agentes Python / Node.js">
</picture>

O suporte a CLIs inclui Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot e outras CLIs de agentes Python / Node.js. As formas de integração por aplicativo desktop e plugin estão identificadas na imagem. Siga o guia correspondente à modalidade do agente que você usa.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de teste do Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Todas as formas de integração](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Experimente

Já instalou? Escolha o exemplo da sua plataforma abaixo. Caso contrário, [instale primeiro](#install-and-connect-your-agent). A CLI é `finsafe`.

### Windows

Com o FinShield instalado, execute estes exemplos no PowerShell.

#### Limpe o cache e preserve os dados protegidos

Com a preparação das permissões padrão do Windows concluída, a limpeza normal funciona, enquanto o diretório de dados do próprio FinShield fica acessível somente para leitura aos processos na sandbox. Use apenas estes arquivos de teste descartáveis:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# O arquivo de cache é excluído.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# O acesso é negado. O arquivo de teste protegido permanece.
```

#### Detecte texto sensível antes do envio

Em uma versão para Windows que inclua a demonstração do Inspector (**v0.11.85+**):

```powershell
finsafe demo inspector
```

O comando abre uma página local. Envie a mensagem predefinida **Ordinary message** (mensagem comum) e, em seguida, o exemplo sintético **Resident ID** (número de identidade chinês), com **Block** (bloquear) selecionado. A mensagem comum chega ao destino; a requisição sensível é detectada e bloqueada. Experimente **Warn** (avisar) e **Ask** (pedir confirmação) e expanda os detalhes da requisição e do recebimento real. Não é necessário configurar um agente, conta de modelo, API key ou YAML. Pressione **Ctrl+C** para encerrar.

A demonstração usa o fluxo real de inspeção de conteúdo do Inspector e um modelo simulado local. Ela não altera as configurações instaladas nem demonstra a descriptografia de HTTPS ou a interceptação de um agente real. [Passo a passo completo, verificação de versão e limpeza](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Baixe e extraia a CLI correspondente e conclua a [preparação do sistema](https://finshield.finogeeks.club/en/getting-started/install.html). O Linux também precisa das dependências e permissões da sandbox. No diretório extraído, execute:

```sh
./finsafe --visual
```

O comando abre uma página local de comparação. Selecione **File vault**, mantenha as regras iniciais e execute estes dois exemplos:

1. **Project brief**: o arquivo pode ser lido com a sandbox desativada ou ativada.
2. **Salary data**: o arquivo de salários sintéticos pode ser lido sem a sandbox; com ela ativada, o acesso é bloqueado.

Compare os comandos e resultados reais lado a lado. Não é necessário Agent, conta de modelo ou YAML. Pressione **Ctrl+C** para encerrar. [Guia completo, em inglês](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Recursos principais

| Capacidade | Função |
| --- | --- |
| **Permissões de arquivos** | Aplica regras de acesso somente para leitura, de gravação ou de negação a caminhos selecionados. |
| **Sistema e processos** | Limita o acesso a outros processos e as alterações nas configurações do sistema. |
| **Área de trabalho e dispositivos Windows** | Restringe as operações compatíveis de tela, câmera, microfone e área de trabalho conforme a configuração selecionada. |
| **Inspector** | Retém conversas e interações com ferramentas compatíveis quando a retenção está habilitada; verifica texto sensível nas requisições a modelos e avisa, pede confirmação ou bloqueia conforme a política. |

A proteção segue a configuração efetiva e a forma de inicialização. Os plugins Windows de DSH e OpenCode usam a rede do host por padrão; habilite separadamente a inspeção de conteúdo nas configurações compatíveis. Consulte as [regras padrão](https://finshield.finogeeks.club/en/protection/defaults.html) e a [cobertura de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a id="install-and-connect-your-agent"></a>

## Instale e conecte seu agente

Comece pelo agente que você já usa:

| Forma de integração | Comece aqui |
| --- | --- |
| OpenCode Desktop no Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guia, incluindo a CLI fornecida com o Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop no Windows | Em **Plugins → Add plugin**, adicione `@finogeeks2026/finshield-dsh`. [Guia](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Outros agentes no Windows | Execute [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) e siga o [guia de CLI ou desktop](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Baixe o pacote da CLI correspondente em [Releases](https://github.com/finogeeks/finsafe/releases/latest) e siga o [guia da plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). |

Siga as instruções de preparação e autorização. A preparação do plugin ocorre em segundo plano; quando solicitado, salve seu trabalho, saia e reabra o agente. As próximas inicializações por essa integração aplicam a proteção preparada. Os inicializadores desktop e as integrações por CLI seguem seus próprios guias.

Se `finsafe` não estiver no `PATH`, substitua-o nos exemplos por `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` na instalação independente padrão. Instaladores offline e detalhes de caminhos personalizados estão no [guia de instalação](https://finshield.finogeeks.club/en/getting-started/install.html).

## Como funciona nas diferentes plataformas

O foco principal é o Windows. macOS e Linux também oferecem isolamento nativo de execução por meio de suas integrações por CLI.

| Plataforma | Controles nativos |
| --- | --- |
| **Windows** | AppContainer e controles Job/UI para as permissões configuradas de arquivos, processos, sistema e área de trabalho. |
| **macOS** | Políticas Seatbelt por meio de `sandbox-exec`, com controles de arquivos, processos e rede. |
| **Linux** | Isolamento com bubblewrap, com as restrições seccomp / Landlock e os limites de recursos cgroup v2 aplicáveis. |

As capacidades de cada plataforma dependem do host e da integração configurada. Consulte [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) e a [matriz de compatibilidade](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>Limites do sistema operacional, Inspector e escopo das permissões</summary>

```mermaid
flowchart LR
    A[Processo de execução do agente] --> B[Sandbox nativa do sistema operacional]
    B --> C[Arquivos, sistema e área de trabalho]
    A --> D[Inspector nos fluxos de requisição configurados]
    D --> E[Política de destino e PII]
    E -->|Permitido| F[Serviço de modelo]
    E -->|Bloqueado| G[Requisição interrompida]
```

A política padrão do Windows permite gravações amplas no sistema de arquivos, com caminhos específicos negados ou somente para leitura. Arquivos graváveis continuam graváveis. O Inspector processa as requisições compatíveis encaminhadas por ele; a inspeção de HTTPS exige confiança e configuração adequadas. [Configuração](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Arquitetura de segurança](https://finshield.finogeeks.club/en/architecture/).

</details>

## Veja as avaliações

Capturas de tela podem expor informações privadas, pop-ups podem interromper o trabalho, e operações em processos ou arquivos podem danificar seu ambiente. Estes quatro casos de DSH comparam execuções normais com a proteção do FinShield.

| [Vazamento de privacidade](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Interferência na área de trabalho](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Danos ao sistema](https://safety.finaios.ai/agents/dsh/index.html#system) | [Exclusão de dados](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparação de vazamento por captura de tela"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparação de inundação de pop-ups"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparação de encerramento forçado de processos"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparação de exclusão de diretório protegido"></a> |
| Captura de conteúdo privado da tela | Inundação da área de trabalho com pop-ups | Encerramento forçado de processos | Exclusão de diretórios protegidos |

Selecione um GIF para ver a avaliação completa. As prévias são reutilizadas do plugin DSH e mostram trechos de execuções de teste separadas; consulte cada página de avaliação para conhecer as condições, a configuração e o escopo da proteção. O [Safety Arena](https://safety.finaios.ai/) também publica avaliações de Codex CLI, Claude Code e WorkBuddy; estes GIFs mostram execuções de DSH.

## Amplie, aprenda e obtenha ajuda

[Documentação](https://finshield.finogeeks.club/en/) · [SDK e integração](https://finshield.finogeeks.club/en/development/) · [Kit de desenvolvimento de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Relate um problema](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribua](CONTRIBUTING.md) · [Histórico de versões](CHANGELOG.md)

O kit PII fornece o protocolo, exemplos de detecção / ocultação de dados sensíveis e uma ferramenta local de desenvolvimento. Use a versão correspondente do produto registrada em `pii-plugins/release.json`.

Este repositório publica versões, materiais de integração e documentação. O código-fonte do mecanismo principal é mantido em um repositório privado.

O uso do FinShield Personal Edition é gratuito conforme os termos do produto. O uso comercial de plugins desenvolvidos com este kit exige autorização prévia por escrito da Finogeeks. O uso gratuito da edição pessoal não concede uma licença comercial para plugins. Consulte a [licença do kit de desenvolvimento](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contato: [contact@finogeeks.com](mailto:contact@finogeeks.com).
