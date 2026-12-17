import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const repository=new URL('../../../../',import.meta.url);
const read=path=>readFileSync(new URL(path,repository),'utf8');
const guide=locale=>'https://finshield.finogeeks.club/'+(locale==='zh'?'zh-CN':'en')+'/agents/dsh.html';
function checkFooter(html,locale){
  const footer=html.match(/<footer[^>]*>(.*?)<\/footer>/s)?.[1];
  assert.ok(footer,'the documentation link must be visible in the page footer');
  const links=[...footer.matchAll(/<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)];
  assert.equal(links.length,3);
  assert.equal(links[1][1],guide(locale));
  assert.equal(links[1][2],locale==='zh'?'使用文档 ↗':'Documentation ↗');
  assert.doesNotMatch(html,/0\.10\.50|finaios\.ai\/(?:en|zh-hans)\/products\/finshield/);
}

test('the shipped browser rewrites legacy Discover links before selecting a platform',async()=>{
  const links=['https://safety.finaios.ai/','https://www.finogeeks.com/products/finshield'].map(href=>({href}));
  let plugin;
  runInNewContext(read('integrations/dsh/client.js'),{
    window:{__ModuleLoader__:{load:({factory})=>{plugin=factory(()=>React);}}},
    document:{body:{},querySelector:()=>({querySelectorAll:()=>links})},
    MutationObserver:class{observe(){}},cancelAnimationFrame(){},requestAnimationFrame(){},
  });
  await plugin.apply({effect:run=>run(),locale:{register(){},bind(){}},inject(){},remote:{$mount(){}}});
  for(const link of links)assert.equal(link.href,'https://finshield.finogeeks.club/en/');
});

test('shipped DSH browser bundle renders localized documentation and feedback',()=>{
  let plugin;
  runInNewContext(read('integrations/dsh/client.js'),{
    URL,setTimeout:()=>0,clearTimeout:()=>{},
    window:{__ModuleLoader__:{load:({factory})=>{plugin=factory(name=>{assert.equal(name,'react');return React;});}}},
  });
  const messages={};let Component,inputs;
  const ctx={effect:run=>run(),locale:{register:(namespace,value)=>{messages[namespace]=value;},bind:namespace=>key=>messages[namespace].zh[key]},
    slots:{inject:(_slot,run)=>run(),register:(options,view)=>{if(options.name==='plugins.bundle.config'){Component=view;inputs=options.inject();}}},
    remote:{$mount:async()=>{},finsafeWindows:{status:async()=>({ok:true,value:{phase:'protected',currentProtected:true}})}},
    layout:{selectPanel:()=>{}},inject:(_services,register)=>register(ctx)};
  return plugin.apply(ctx).then(()=>{
    for(const locale of ['zh','en'])for(const platform of ['win32','darwin']){
      const store={subscribe:()=>()=>{},showPage:()=>{},getSnapshot:()=>({status:{phase:'protected',currentProtected:true,feedback:{platform}}})};
      checkFooter(renderToStaticMarkup(React.createElement(Component,{...inputs,store,windowsT:key=>messages['finshield.windows'][locale][key],unixT:key=>messages['finshield.unix'][locale][key]})),locale);
    }
  });
});

test('the browser reports failed status reads and recovers on either platform without loading the other page',async()=>{
  for(const platform of ['win32','darwin']){
    let plugin,Component,inputs;
    const poison=platform==='win32'?'const {projectStatus}=PROTECTION_MODEL;':'const {projectStatus,createProtectionStore}=PROTECTION_MODEL;';
    const source=read('integrations/dsh/client.js');assert.ok(source.includes(poison));
    runInNewContext(source.replace(poison,'throw Error("unselected platform evaluated");'+poison),{
      URL,setTimeout:()=>0,clearTimeout:()=>{},window:{__ModuleLoader__:{load:({factory})=>{plugin=factory(()=>React);}}}});
    const messages={};
    let response={ok:false,error:{message:'Host disconnected'}};
    const ctx={effect:run=>run(),locale:{register:(name,value)=>{messages[name]=value;},bind:name=>key=>messages[name].zh[key]},
      slots:{inject:(_name,run)=>run(),register:(options,view)=>{if(options.name==='plugins.bundle.config'){Component=view;inputs=options.inject();}}},
      remote:{$mount:async()=>{},finsafeWindows:{status:async()=>response}},
      layout:{selectPanel:()=>{}},inject:(_services,register)=>register(ctx)};
    await plugin.apply(ctx);
    const render=()=>renderToStaticMarkup(React.createElement(Component,inputs));
    await inputs.store.refresh();
    assert.match(render(),/role="alert">Host disconnected/);
    response={ok:true,value:{phase:'protected',currentProtected:true,feedback:{platform}}};
    await inputs.store.refresh();
    checkFooter(render(),'zh');
  }
});

test('Discover and the canonical preview keep documentation and omit the retired migration notice',()=>{
  const scope={window:{}};
  runInNewContext(read('windows/prototypes/assets/protection-preview.js'),scope);
  for(const locale of ['zh','en']){
    for(const html of Object.values(scope.window.FinShieldImplementedPreview.pages[locale]))checkFooter(html,locale);
    const detail=read('integrations/dsh/detail/'+locale+'.md');
    assert.ok(detail.includes('['+(locale==='zh'?'使用文档':'Documentation')+' ↗]('+guide(locale)+')'));
    assert.doesNotMatch(detail,/0\.10\.50|finaios\.ai\/zh-hans\/products\/finshield/);
  }
  const source=read('windows/prototypes/dsh-plugin.html');
  assert.match(source,/id="fs-discovery-documentation"/);
  assert.doesNotMatch(source,/0\.10\.50|fs-discovery-migration|finaios\.ai\/zh-hans\/products\/finshield/);
});

test('component preview and portable review entry match their editable sources',()=>{
  const cwd=fileURLToPath(repository);
  execFileSync(process.execPath,['windows/prototypes/build-protection-preview.cjs','--check'],{cwd,stdio:'pipe'});
  execFileSync('python',['windows/prototypes/build-preview.py','--check'],{cwd,stdio:'pipe'});
});

test('the existing plugin preview renders OpenCode from its own page component',()=>{
  const scope={window:{}};
  runInNewContext(read('windows/prototypes/assets/protection-preview.js'),scope);
  for(const locale of ['zh','en'])for(const html of Object.values(scope.window.FinShieldImplementedPreview.applications.opencode.pages[locale])) {
    assert.match(html,/OpenCode/);
    assert.doesNotMatch(html,/DSH/);
    assert.match(html,/class="fs-network"/);
    assert.match(html,locale==='zh'?/插件暂不支持/:/plugin does not support it yet/);
    assert.match(html,/https:\/\/github.com\/finogeeks\/finsafe\/releases/);
  }
});

test('the existing plugin review includes the approved Mac overview with personal download and Windows footer',()=>{
  const scope={window:{}};
  runInNewContext(read('windows/prototypes/assets/protection-preview.js'),scope);
  const mac=scope.window.FinShieldImplementedPreview.applications['dsh-macos'];assert.ok(mac);
  for(const locale of ['zh','en'])for(const html of Object.values(mac.pages[locale])) {
    assert.match(html,/data-platform="darwin"/);assert.match(html,/fs-mac-features/);
    assert.doesNotMatch(html,/finshield-mac-ai|llms\.txt|fs-mac-directories|fs-mac-howto|macOS个人版/);
    assert.match(html,/https:\/\/github.com\/finogeeks\/finsafe\/releases/);
    assert.match(html,locale==='zh'?/下载 FinShield 个人版/:/Download FinShield Personal/);
    checkFooter(html,locale);
  }
  assert.match(read('windows/prototypes/dsh-plugin.html'),/value="dsh-macos"/);
});

test('the client builder preserves the shipped documentation entry and localized Discover pages',()=>{
  const outputs=['integrations/dsh/client.js',...['en','zh'].flatMap(locale=>[
    'integrations/dsh/detail/'+locale+'.md','windows/prototypes/assets/finshield-discover.'+locale+'.md'])];
  const before=outputs.map(read);
  execFileSync(process.execPath,['integrations/dsh/build-client.mjs'],{cwd:fileURLToPath(repository),stdio:'pipe'});
  for(const [index,path] of outputs.entries())assert.equal(read(path),before[index],path+' must be rebuilt before submission');
});

test('installed-page fixture accepts the documentation link in either language',async()=>{
  for(const locale of ['zh','en']){
    const links=[guide(locale),'https://safety.finaios.ai/agents/dsh/'+(locale==='zh'?'zh-CN':'index.html')];
    const section={innerText:'FinShield protected',querySelectorAll:()=>Array(4),querySelector:selector=>{
      const prefix=selector.match(/href\^="([^"]+)"/)?.[1],suffix=selector.match(/href\$="([^"]+)"/)?.[1];
      return links.some(href=>(!prefix||href.startsWith(prefix))&&(!suffix||href.endsWith(suffix)))?{}:null;
    }};
    const buttons=['Plugins','FinShield'].map(textContent=>({textContent,getAttribute:()=>null,click:()=>{}}));
    const result=await runInNewContext(read('integrations/dsh/windows/test/fixtures/verify-page.js'),{
      document:{querySelectorAll:()=>buttons,querySelector:()=>section},
      setTimeout:()=>{throw Error('The fixture rejected the current page links');},
    });
    assert.equal(result.rendered,true,locale);
  }
});
