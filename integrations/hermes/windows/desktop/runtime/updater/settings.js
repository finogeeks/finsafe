import {join} from 'node:path';

export function resolveSettings(input,folders,release) {
  const nativeVersionRoot=join(folders.programFiles,'FinSAFE','hermes-plugin-versions');
  const configurationVersionRoot=join(folders.programData,'FinSAFE','hermes-plugin-versions');
  const manageInstallation=input.use_existing_installation!==true;
  const installation=manageInstallation?join(nativeVersionRoot,release):input.installation;
  const configuration=manageInstallation?join(configurationVersionRoot,release,'config'):input.configuration;
  if(!installation||!configuration)throw Error('Select the existing FinShield installation and configuration in Hermes plugin settings');
  return {installation,configuration,executable:join(installation,'finsafe.exe'),yamlPath:join(configuration,'effective.yaml'),
    manageInstallation,nativeVersionRoot,configurationVersionRoot,localAppData:folders.localAppData,
    downloads:join(folders.localAppData,'FinSAFE','hermes-plugin','downloads'),
    updaterRoot:join(folders.localAppData,'FinSAFE','hermes-updater'),requestedRelease:release};
}
