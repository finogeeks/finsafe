import {readFileSync,writeFileSync} from 'node:fs';

export function buildBrowserModule(source,messages={}){
  return `// Generated from this platform's client sources.\nmodule.exports=function({require,PROTECTION_MODEL,FEEDBACK_MODEL,BRAND_LOGO,BROWSER}){\nconst module={exports:{}};const exports=module.exports;\nconst MESSAGES=${JSON.stringify(messages)};\n${source}\nreturn module.exports;\n};\n`;
}

export function buildPlatformClient(directory,{write=true}={}){
  const result=buildBrowserModule(readFileSync(new URL('./client/page.cjs',directory),'utf8'),JSON.parse(readFileSync(new URL('./client/messages.json',directory),'utf8')));
  if(write)writeFileSync(new URL('./client.cjs',directory),result);
  return result;
}
