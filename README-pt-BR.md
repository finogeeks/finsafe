# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · **Português (Brasil)** · [日本語](README-ja.md) · [한국어](README-ko.md)

**Sandbox no nível do sistema operacional para os principais agentes de IA.**

Para concluir tarefas, os agentes leem arquivos, executam comandos e iniciam ferramentas como Python e Node.js. Esses programas normalmente herdam as permissões do seu usuário: podem trabalhar com os arquivos do projeto, mas também alterar arquivos fora do escopo da tarefa.

O FinShield executa os processos dos agentes compatíveis e suas ferramentas em uma sandbox do sistema operacional, aplicando os limites configurados ao acesso a arquivos, às operações do sistema e ao acesso à área de trabalho e aos dispositivos Windows. O Inspector pode reter interações compatíveis com modelos e verificar texto sensível antes do envio de uma requisição, com ações de política para avisar, pedir confirmação ou bloquear.

[Início rápido](#install-and-connect-your-agent) · [Documentação](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Download](https://github.com/finogeeks/finsafe/releases/latest)

A documentação completa está disponível em [inglês](https://finshield.finogeeks.club/en/) e [chinês simplificado](https://finshield.finogeeks.club/zh-CN/).

## Agentes compatíveis

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao e outras CLIs de agentes Python / Node.js">
</picture>

O FinShield integra-se a CLIs de agentes Python / Node.js, incluindo Codex, Claude Code, Pi, Gemini, Kimi Code e GitHub Copilot. Os aplicativos desktop usam integrações por inicializador ou plugin, conforme indicado na imagem. Escolha o guia correspondente à modalidade do agente que você usa.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de teste do Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Todas as formas de integração](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Verifique a proteção

Os exemplos abaixo verificam permissões de arquivos e inspeção do conteúdo de requisições. Conclua a [instalação e a preparação do sistema](#install-and-connect-your-agent), depois escolha sua plataforma. Eles usam arquivos de teste e serviços locais, sem conectar um agente ou uma conta de modelo. A ferramenta de linha de comando é `finsafe`.

### Windows

Use o PowerShell. O exemplo de arquivos exige a preparação das permissões padrão dos diretórios; o exemplo do Inspector exige uma instalação do FinShield para Windows que inclua `finsafe demo inspector`.

#### Permissões de arquivos: teste a exclusão em um diretório somente para leitura

Crie um arquivo de teste no diretório temporário e outro no diretório de dados do próprio FinShield. A configuração padrão permite gravar no primeiro e torna o segundo somente para leitura para os processos na sandbox. O PowerShell comum cria os arquivos; `finsafe run` executa o comando de exclusão dentro da sandbox:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# A exclusão é concluída.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# O acesso é negado. O arquivo permanece.
```

Os dois arquivos foram criados pelo mesmo usuário; as permissões dos diretórios dentro da sandbox explicam a diferença entre os resultados. Outros caminhos graváveis ainda podem ser alterados ou excluídos. Consulte as [regras padrão](https://finshield.finogeeks.club/en/protection/defaults.html).

#### Inspeção de conteúdo: bloqueie texto sensível antes que chegue a um modelo

Inicie a demonstração local do Inspector:

```powershell
finsafe demo inspector
```

O comando abre uma página local e inicia um receptor que simula um modelo. Mantenha **Block** selecionado e envie as duas mensagens predefinidas. Compare o resultado da inspeção com o registro do receptor:

1. **Ordinary message** (mensagem comum): a inspeção permite a requisição e o receptor a recebe.
2. **Resident ID** (número de identidade chinês sintético): uma regra de informação sensível é acionada, a requisição é bloqueada e o receptor não recebe nenhuma requisição.

Mude para **Warn** ou **Ask** para comparar as formas de tratamento. A demonstração usa o fluxo real de inspeção, não exige chave de API nem YAML e não habilita a inspeção em outros aplicativos. Ela não demonstra a descriptografia de HTTPS nem a interceptação de um agente real. Pressione **Ctrl+C** para encerrar. [Passo a passo e limpeza dos arquivos de teste](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Baixe e extraia a CLI correspondente ao seu sistema, depois conclua a [preparação da plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). O Linux também exige as dependências e permissões necessárias para a sandbox. No diretório extraído, execute:

```sh
./finsafe --visual
```

O comando abre uma página local de comparação. Selecione **File vault** e mantenha as regras iniciais. Compare o mesmo acesso a arquivo com a sandbox desativada e ativada:

1. **Project brief**: o arquivo pode ser lido com a sandbox desativada ou ativada.
2. **Salary data**: o arquivo de salários sintéticos pode ser lido sem a sandbox; com ela ativada, o acesso é bloqueado.

A demonstração gera arquivos sintéticos e mostra os comandos efetivamente executados junto com seus resultados. Não é necessário escrever YAML manualmente. Pressione **Ctrl+C** para encerrar. [Passo a passo completo](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Recursos principais

| Capacidade | Função |
| --- | --- |
| **Permissões de arquivos** | Aplica regras de acesso somente para leitura, de gravação ou de negação a caminhos selecionados, limitando leitura, alteração e exclusão. |
| **Sistema e processos** | Limita o acesso a outros processos e as alterações nas configurações do sistema. |
| **Área de trabalho e dispositivos Windows** | Aplica os limites configurados às operações compatíveis de captura de tela, câmera, microfone e área de trabalho. |
| **Inspector** | Nos fluxos de requisições integrados, retém conversas e interações com ferramentas compatíveis quando configurado, verifica texto sensível enviado e avisa, pede confirmação ou bloqueia. |

O escopo efetivo depende da configuração e da forma de inicialização. Por exemplo, os plugins Windows de DSH e OpenCode usam a rede do host por padrão; instalar um plugin não habilita a inspeção do conteúdo de requisições. Consulte as [regras padrão](https://finshield.finogeeks.club/en/protection/defaults.html) e a [cobertura de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a id="install-and-connect-your-agent"></a>

## Instale e conecte seu agente

Escolha o agente que você usa. OpenCode e DSH Desktop permitem instalação por plugin; para as outras integrações, siga o guia para iniciá-las pelo FinShield.

| Forma de integração | Comece aqui |
| --- | --- |
| OpenCode Desktop no Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guia, incluindo a CLI fornecida com o Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop no Windows e macOS | Em **Plugins → Add plugin**, adicione `@finogeeks2026/finshield-dsh`. [Guia](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Outros agentes no Windows | Baixe o instalador do Windows na [versão mais recente](https://github.com/finogeeks/finsafe/releases/latest) e siga o [guia de CLI ou desktop](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Baixe o pacote da CLI correspondente em [Releases](https://github.com/finogeeks/finsafe/releases/latest) e siga o [guia da plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). |

Os plugins preparam os componentes nativos e as permissões de diretórios em segundo plano. Siga as solicitações de autorização durante a instalação ou as atualizações. Quando a preparação terminar e for solicitada uma reinicialização do agente, salve sua tarefa, saia e reabra o agente. As próximas inicializações por essa integração aplicam as regras de permissão preparadas. Os guias específicos explicam a preparação da CLI independente e do inicializador desktop.

Em uma instalação independente padrão do Windows, se `finsafe` não estiver no `PATH`, substitua-o nos exemplos por `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`. O [guia de instalação](https://finshield.finogeeks.club/en/getting-started/install.html) descreve os instaladores offline e os caminhos personalizados.

## Isolamento nativo em cada plataforma

O FinShield usa os mecanismos de isolamento do sistema operacional do host. O Windows oferece integrações por plugins, inicializadores de desktop e CLI. O macOS oferece o plugin do DSH Desktop e a CLI independente; o Linux usa a CLI independente.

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

As regras padrão do Windows permitem gravações amplas no sistema de arquivos, com regras de negação e somente leitura para caminhos específicos. Arquivos graváveis ainda podem ser alterados ou excluídos. Somente as requisições compatíveis encaminhadas pelo Inspector recebem sua política de conteúdo; a inspeção de HTTPS também exige confiança e configuração adequadas. [Configuração](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Arquitetura de segurança](https://finshield.finogeeks.club/en/architecture/).

</details>

## Resultados das avaliações

Estas quatro avaliações de DSH no Windows comparam execuções normais com a proteção do FinShield em captura de tela, pop-ups, encerramento de processos e exclusão de diretórios. Selecione um GIF para ver as condições, as gravações e os resultados do experimento.

| [Vazamento de privacidade](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Interferência na área de trabalho](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Danos ao sistema](https://safety.finaios.ai/agents/dsh/index.html#system) | [Exclusão de dados](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparação de vazamento por captura de tela"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparação de inundação de pop-ups"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparação de encerramento forçado de processos"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparação de exclusão de diretório protegido"></a> |
| Leitura do conteúdo da tela | Criação repetida de pop-ups | Encerramento de outros processos | Exclusão de diretórios protegidos |

Os GIFs reutilizam as prévias do plugin DSH, com trechos das execuções de cada experimento. As páginas documentam as condições, a configuração e o escopo das permissões. O [Safety Arena](https://safety.finaios.ai/) também publica avaliações de Codex CLI, Claude Code e WorkBuddy, organizadas por agente e cenário.

## Desenvolvimento e suporte

[Documentação](https://finshield.finogeeks.club/en/) · [Blog técnico](https://finshield.finogeeks.club/en/blog/) · [SDK e integração](https://finshield.finogeeks.club/en/development/) · [Kit de desenvolvimento de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Relate um problema](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribua](CONTRIBUTING.md) · [Histórico de versões](CHANGELOG.md)

O kit PII inclui o protocolo, exemplos de detecção e ocultação de dados sensíveis e ferramentas locais de depuração. Use a versão correspondente ao seu produto; as informações de versão estão registradas em `pii-plugins/release.json`.

Este repositório publica versões, materiais de integração e documentação. O código-fonte do mecanismo principal é mantido em um repositório privado.

O uso do FinShield Personal Edition é gratuito conforme os termos do produto. O uso comercial de plugins desenvolvidos com este kit exige autorização prévia por escrito da Finogeeks. O uso gratuito da edição pessoal não concede uma licença comercial para plugins. Consulte a [licença do kit de desenvolvimento](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contato: [contact@finogeeks.com](mailto:contact@finogeeks.com).
