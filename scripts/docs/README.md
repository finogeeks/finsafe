# Maintain the multilingual README

Edit `README-en.md`, `README-zh.md`, `README-es.md`, `README-ar.md`,
`README-fr.md`, `README-pt-BR.md`, `README-ja.md`, or `README-ko.md` at the
repository root. These are the complete translation sources. They share the
same structure, commands, version scope, artwork and product terms.

Generate the main GitHub README after changing a translation:

```sh
node scripts/docs/build-readme.mjs
node scripts/docs/build-readme.mjs --check
```

The main README uses GitHub-supported named `details` sections and page-fragment
links. Selecting a language reveals its section and closes the previous language
in browsers that support exclusive details groups. No JavaScript, external
language service or additional page request is required. English starts open;
readers can also use the native section summaries.

The `user-content-` fragment prefix matches GitHub's sanitized anchor names.
Keep installation anchors scoped to each language. Arabic prose is RTL;
commands, paths and the mechanism diagram stay LTR.

The README has eight languages. The full documentation site and demo UI retain
their documented English/Simplified Chinese scope. A README translation does not
add a new product UI or website locale.
