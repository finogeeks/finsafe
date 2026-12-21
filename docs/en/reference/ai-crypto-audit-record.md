---
pageType: record
language: en
---

# AI-assisted cryptographic code audit: selected experiment records

[中文](../../zh-CN/reference/ai-crypto-audit-record.md) · [Read the article](../blog/ai-crypto-code-audit.md)

This page summarizes the experiment's scope, source inventory, process, and results from four Markdown documents supplied by the operator. It is a selection from the original report, not a new scan or retest.

## Audit scope and materials

| Item | What the original report records |
| --- | --- |
| Audit target | FATE_PSS, a FATE 1.x code tree |
| Code scope | Cryptographic implementations and related application calls under `python/federatedml/` |
| Checking basis | 20 checking rules compiled from cryptography textbooks and papers |
| Results | Analyses of 8 issues, with further application call-path checks for 2 of them |

The four documents in the original package serve different purposes:

| Original file | What it records |
| --- | --- |
| `README.md` | The scope of the package and its file inventory |
| `01_crypto_patterns_schema.md` | The 20 rules and their relationship to cryptographic design patterns |
| `02_fate_pss_crypto_audit.md` | A summary of 8 issues, code-behavior analysis, and remediation suggestions |
| `03_critical_findings_verification.md` | Application call relationships and impact analysis for secure information retrieval and private set intersection |

The rule compilation cites Dan Boneh's Cryptography I lectures, the cryptography textbook by Boneh and Shoup, and *Tropyc: A Pattern Language for Cryptographic Software*. This page retains the source inventory and result summaries; it does not reproduce the complete rule library or detailed reports.

## Recorded experiment process

The supplied materials record the following three stages. This table describes existing outputs, not a scan tool's execution log.

| Stage | What was done | Output |
| --- | --- | --- |
| Compile checking criteria | Organize requirements from textbooks and papers into rules for code review | 20 rules covering confidentiality, integrity, encryption composition, key handling, protocols, and related categories |
| Check the code | Ask AI to check implementations against the rules and document relevant code behavior and concerns | Analyses of 8 issues |
| Follow application calls | Examine the application call relationships and data flows for two main issues | Two additional analyses: secure information retrieval and private set intersection |

## Results inventory

The table corresponds to the original report's 8 analyses.

| Number | Review topic | Available material |
| --- | --- | --- |
| 1 | Keystream reuse in OFB encryption | Code analysis and an account of secure information retrieval application calls |
| 2 | Generated parameters that differ from configuration requirements, and ordinary random-number tools used for secret values | Code analysis and an account of private set intersection application calls |
| 3 | Truncation of a shared secret and the random-number tool used afterward | Code-behavior analysis |
| 4 | Fixed values in XOR encryption and the message-checking method | Code-behavior analysis |
| 5 | Authentication-tag handling in EAX encryption | Code-behavior analysis |
| 6 | Identity verification and trust assumptions in DH key exchange | Code-behavior analysis; other system layers need to be checked |
| 7 | The purpose of raw RSA operations and their default parameters | Code-behavior analysis; the protocol needs to be checked |
| 8 | Hash algorithm options and their actual uses | Code-behavior analysis; configuration needs to be checked |

The article discusses the first two issues to explain why correct application results are not enough to show that security requirements have been met. The actual impact of the other items also depends on their uses, configuration, and other parts of the system.

Return to [the article](../blog/ai-crypto-code-audit.md).
