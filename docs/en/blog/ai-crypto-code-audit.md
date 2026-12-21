---
pageType: article
pageClass: crypto-audit-article
---

# Encrypted—So Why Is Information Still Leaking?

<p class="crypto-article-subtitle">—AI-assisted audit of cryptographic code</p>

[中文](../../zh-CN/blog/ai-crypto-code-audit.md) · [Experiment record](../reference/ai-crypto-audit-record.md)

<figure class="crypto-article-cover">
  <img src="/blog/ai-crypto-code-audit-cover.webp" alt="Concept illustration: a closed padlock protects a folder, surrounded by document and data symbols" width="1672" height="941">
</figure>

In the Internet age, encryption and decryption are things we encounter almost every day. We enter a password to log in to social media, and bank card payments often require one too. These are examples we see directly. Many other encryption and decryption processes are less noticeable. Data sent over the Internet, for example, usually needs to be encrypted and decrypted. It is no exaggeration to say that encryption and decryption are the foundation of the entire Internet.

We generally assume that the underlying encryption algorithms are secure. We also assume that their implementations in code are secure. Whether that is actually true is the question this article explores.

Before discussing the details, we first need to be clear about what makes encryption and decryption secure. A document has been encrypted, and its key is well protected. Even if someone else gets the file, all they see is a string of unreadable characters. It is easy to conclude that the information inside is safe. But this is only the first layer of security.

**Being unable to decrypt does not mean knowing nothing.** Suppose two confidential price quotes happen to be for the same amount. If their encrypted results are also identical, someone who receives the data can tell that the two quotes match, even without knowing the exact amount. They have neither obtained the key nor recovered the quotes, but they have already learned something they were not entitled to know.

Encryption also needs to protect against this kind of leakage. For data whose repeated values need to remain hidden, a common security practice is to produce different ciphertexts from the same content, so that people cannot spot patterns directly from repeated results. Strictly speaking, different ciphertexts are only one of the requirements. We will not go into the other details here. [Google's explanation of encryption](https://developers.google.com/tink/aead)

Functional tests can easily miss this kind of problem. On the surface, the program encrypts normally, someone with the key can decrypt correctly, and someone without it cannot decrypt directly. Tests that check only these functions therefore have a hard time finding the problem. In reality, an unauthorized person may still gain extra information, or even get past the protection of encryption, by collecting and analyzing ciphertexts. (Collecting ciphertexts over the Internet is not difficult, especially in the AI age.) Code review is therefore particularly important for finding these implementation problems. But reviewers need both sufficient programming ability and a deep knowledge of cryptography, so there are few people who can do this work. These problems also tend to be deeply hidden in the code, making them hard to find even for experienced reviewers. Now that we have AI, we wanted to find out whether it could help us with this task.

## How we ran the experiment

We chose the open-source project FATE for the audit. FATE is a well-known project that aims to help institutions, such as banks, insurers, and securities firms, compute together or train models while protecting their respective data. For example, if two institutions want to identify their shared customers without handing over their complete customer lists, they need this kind of privacy-preserving computation. [About the FATE project](https://github.com/FederatedAI/FATE)

There is a direct reason for choosing this kind of code: privacy protection is one of its main goals, so the code draws extensively on cryptography and contains many related implementations. It is also a well-known open-source project. There is reason to believe that other systems draw on its implementations to some extent when adding cryptographic functions. This is especially relevant in the age of AI coding, when open-source code on GitHub is an important source of learning material for AI.

We first compiled 20 checking rules from cryptography textbooks and papers, then asked AI to check the code against them. For example, we checked which values must not be reused under the same key, and whether the random numbers used to generate keys were suitable. For the main issues found, we then looked at how the code was called in the actual application, what data it processed, who received the results, and what effects the issues might have. We ended up with analyses of 8 issues. For 2 of them, we also checked the application call paths.

[Experiment record and source inventory](../reference/ai-crypto-audit-record.md)

## What we found

Two of the 8 issues are worth discussing in more detail. Both pieces of code could carry out calculations such as encryption and decryption normally, yet the expected protection was greatly reduced. Think of a car's seat belt: it is installed and fastens normally, but if its manufacturing quality does not meet safety requirements, nothing may seem wrong in everyday use. In an actual accident, the consequences could be disastrous. Cryptographic code can have a similar problem: it uses an established algorithm and runs normally, but bugs in the implementation prevent the encryption from providing the required protection.

**The first issue was keystream reuse.** This code used OFB encryption, which takes a key and an initial value to generate a sequence of data used to encrypt the original content. This sequence is called a keystream. Under the same key, the same initial value should not be reused each time encryption starts again. Our review found that the program reused the same initial value when encrypting different records. Using the same initial value means that multiple records reuse the same keystream. As a result, identical content stored in the same format also produces identical ciphertext. [OFB usage requirements](https://www.pycryptodome.org/src/cipher/classic#ofb-mode)

This is the situation illustrated by the price quotes at the start: even without the key, the recipient may be able to tell which records contain the same content. Looking further into the application call paths showed that the issue affected the secure information retrieval component. In this application, the recipient receives ciphertexts for several blocks, but gets only the key for the designated block. Although the other blocks are also sent to the recipient, the data inside them should remain confidential. However, because records within the same block reuse a keystream, the recipient may be able to identify repeated content even without the corresponding key. The key has not leaked, but relationships between data that should have remained confidential have already been exposed.

**The second issue was a mismatch between the configuration requirements and the parameters actually generated.** The private set intersection component required parameters of at least 1024 bits. But with the default 1024-bit configuration, the underlying code actually generated a parameter of only 513 bits. Here, “bits” can be understood simply as the length a computer needs to represent the number. The configuration passed its checks, but the generated result did not meet the requirement.

The same implementation also used an ordinary random-number generator, unsuitable for cryptographic use, to generate secret values. Such tools can generate random numbers, but do not meet the security requirements for generating secrets. Together, these two problems show that even though the application appeared to produce the right results and had encryption in place, the actual implementation did not meet the expected security requirements. The problem was not in the encryption algorithm itself. The code did not follow the relevant requirements. Put simply, the code was wrong.

The other six issues are listed briefly below:

| Finding | Main question involved |
| --- | --- |
| Keeping only 32 bits of a shared secret, then using them to generate random values that protect data | Whether the handling of secret values and the random-number generator meet security requirements |
| Reusing a fixed value in XOR encryption, with a check value that does not change with the message | Whether relationships between content are exposed, and whether changes to the data can be detected |
| Using EAX encryption without generating or verifying an authentication tag | Whether changes to the ciphertext can be detected |
| No verification of the other party's identity in the code related to DH key exchange | Whether another layer verifies identity, and what trust assumptions the application relies on |
| Using raw RSA operations with relatively small default parameters | Which protocol uses the operations, and whether the parameters meet its requirements |
| Allowing MD5, SHA1, or no hashing | What is actually selected, what it is used for, and whether it provides security protection |

The actual impact of these issues still needs to be checked against their uses and configurations. For example, some protocols do require raw RSA operations. Other parts of the system may handle identity verification. And allowing an older algorithm does not mean that an application is actually using it to protect sensitive data.

## AI changes the risk posed by vulnerabilities

These problems did not appear with AI. But before AI became widely used, finding this kind of implementation error often required an understanding of both code and cryptography. Assessing its possible impact also took time and experience. These barriers may have limited the chances of some vulnerabilities being found and exploited, keeping their risks from fully emerging. That does not mean the vulnerabilities themselves were harmless.

AI is changing these conditions. Analysis that once depended heavily on an individual's knowledge and experience can now be assisted by tools. Maintainers can use these tools, and so can attackers. As finding and analyzing problems becomes easier and takes less time, risks that have not previously emerged may more readily turn into real losses. A threat assessment by the UK's NCSC also concludes that AI will increase the speed, scale, and efficiency of existing cyberattacks, while human judgment and verification remain important. [NCSC threat assessment](https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/ai-impact-cyber-threat)

This experiment produced analyses of issues found through code review and leads from application call paths. The actual conditions for exploitation and the impact still need further checking. But it is a reminder: if AI can help us find these issues, others may also use AI to find them. Even if a project has been open source and running for years, the absence of a publicly reported security incident is no reason to keep assuming it is secure.

We therefore want to use AI for this kind of review not just to find a few more bugs, but to recheck existing implementations before risks turn into real losses. For the issues found, we need to check the impact, make the fixes, and confirm that the fixes work. The vulnerabilities may be the same ones as before, but the conditions for finding and exploiting them are changing. The fact that nothing went wrong in the past is no reason to leave them unaddressed today.
