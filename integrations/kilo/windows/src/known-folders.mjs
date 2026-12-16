import {loadKoffi} from '@finogeeks2026/finsafe-sdk';

// Same known-folder contract as DSH: preserve relocation, exclude MSIX redirection.
export function knownFolderEnvironment() {
  const koffi = loadKoffi();
  const ole = koffi.load('ole32.dll'), shell = koffi.load('shell32.dll');
  const guid = ole.func('int32 __stdcall CLSIDFromString(str16, void*)');
  const folder = shell.func('int32 __stdcall SHGetKnownFolderPath(void*, uint32, void*, void*)');
  const free = ole.func('void __stdcall CoTaskMemFree(void*)');
  const result = {...process.env};
  for (const [key, id] of Object.entries({ProgramFiles: '{905E63B6-C1BF-494E-B29C-65B732D3D21A}',
    ProgramData: '{62AB5D82-FDC1-4DC3-A9DD-070D1D495D97}', LOCALAPPDATA: '{F1B32785-6FBA-4FCF-9D55-7B8E7F157091}'})) {
    const identifier = Buffer.alloc(16), out = Buffer.alloc(8);
    if (guid(id, identifier) !== 0) throw Error('Invalid known-folder identifier');
    const code = folder(identifier, 0x00010000, null, out);
    if (code !== 0) throw Error(`SHGetKnownFolderPath ${key}: HRESULT ${code}`);
    const pointer = koffi.decode(out, 'void*');
    try {result[key] = koffi.decode.string16(pointer);} finally {free(pointer);}
  }
  return result;
}
