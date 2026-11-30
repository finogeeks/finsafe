# MXC原版MSYS续测：Node授权后进入MSYS初始化

用户明确授权设置Node目录权限后，先完成权限准备，再冻结新实验组并复用原测试脚本执行。此前Node目录`WRITE_DAC`阻塞已消除：MXC实际创建了固定系统Git中的Bash，观察到AC身份，随后MSYS命名对象初始化报拒绝访问。入口在原定15秒内未结束，由看门狗终止，立即停止后续测试。

## 用户授权的Node目录权限准备

目标仅为`C:/Program Files/nodejs`，新增以下继承式读执行授权：

|身份|SID|权限|
|---|---|---|
|ALL APPLICATION PACKAGES|S-1-15-2-1|`(OI)(CI)(RX)`|
|ALL RESTRICTED APPLICATION PACKAGES|S-1-15-2-2|`(OI)(CI)(RX)`|

通过隐藏的提升权限PowerShell调用Windows原生`icacls`，退出码0。保存了操作前后的目录SDDL、所有者和命令结果。核对后SDDL仅新增上述两项，原有条目不变，所有者仍为SYSTEM。`node.exe`继承了新增授权。没有授予写入、删除、修改ACL或完全控制权限。

这满足MXC对已具备通用AppContainer读执行访问的路径跳过每次DACL增补的条件，因而无需赋予当前用户系统Node目录的`WRITE_DAC`权限。此前该目录缺少MXC可复用的通用AppContainer授权。

新增授权当前保留，未自动撤回。没有执行`wxc-host-prep`，没有修改系统盘根目录或NUL设备权限。

## 固定实验条件

- MXC：官方`@microsoft/mxc-sdk`1.0.1。
- Git：系统Git for Windows 2.51.0.windows.1，原版MSYS DLL。
- 目标：`C:/Program Files/Git/usr/bin/bash.exe --version`。
- 保留CodeBuddy跳过决定；先运行最小Bash启动，再按原目录运行Hermes与基础案例。
- 新建独立结果目录，适配入口读取新组配置；没有修改`run.py`、`mxc_entry.mjs`、案例目录或探针脚本。
- 开始前原冻结文件指纹一致。新组在权限准备之后冻结，包含授权回执，结束时`scripts_unchanged`为`true`。文件指纹不表示权限未发生变化，本组的权限变化已在上一节单独列出。

## 实际结果

stdout为空，没有`GNU bash`版本输出。完整stderr为：

```text
whoami: extra operand ‘/user’
Try 'whoami --help' for more information.
      0 [main] bash (52804) C:\Program Files\Git\usr\bin\bash.exe: *** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
```

观察到实际Bash进程：

```json
{
  "image_path": "C:\\Program Files\\Git\\usr\\bin\\bash.exe",
  "appcontainer": true,
  "appcontainer_sid": "S-1-15-2-1462365263-2246725976-470575524-3335194671-3927592400-2586479107-2886803896"
}
```

这次没有再返回之前的Node目录`WRITE_DAC`／`backend_unavailable`错误，已经进入MSYS初始化。错误属于Windows命名对象目录创建被拒绝，与原版MSYS在原生AC中的已记录错误一致。

但是MXC适配入口没有在该案例固定的15秒外部时限内结束。原看门狗调用`taskkill /PID ... /T /F`终止本次进程树，清理命令返回0；最终记录耗时约15.406秒、`timed_out=true`、外层退出码1、输出流已关闭。没有收到MXC适配器输出的正常子进程结果信封，因此不能把该外层退出码写成Bash自身退出码，也不能据此认定MXC内部等待未完成的具体原因。

看门狗强制终止不等于正常执行了SDK的策略清理；本轮没有验证所有MXC临时授权均已撤回。没有追加权限修复、延长超时或重试。

## 本轮完整状态

|案例|MXC／原版MSYS／Node授权后|
|---|---|
|CodeBuddy实际CLI入口|按用户要求跳过|
|Bash版本／启动|MSYS初始化拒绝访问；外层15秒超时，未通过|
|Hermes真实Shell执行实现|未执行|
|内建printf|未执行|
|外部命令|未执行|
|子Shell|未执行|
|命令替换|未执行|
|管道|未执行|
|重定向／EOF／stderr|未执行|
|后台任务与wait|未执行|
|嵌套Bash|未执行|
|环境变量传递|未执行|
|预期非零退出|未执行|
|条件执行|未执行|
|空格与中文路径|未执行|
|工作目录|未执行|
|Bash调用Python|未执行|
|Bash调用Node.js|未执行|
|Python调用Bash|未执行|
|Node.js调用Bash|未执行|
|本地Git初始化／提交／克隆／fetch|未执行|

本轮没有测试MXC配合兼容MSYS DLL的结果。原版与兼容版必须分组记录，不能将本轮结果外推到兼容运行时组。

## 本地证据

- `results/node-acl-prep-20261130/before.sddl.txt`：Node目录变更前的安全描述符。
- `results/node-acl-prep-20261130/receipt.json`：用户授权目的、身份、读执行权限、操作结果及前后SDDL。
- `results/lab-20261129/workspace/mxc-node-acl-20261130/campaign.json`、`freeze.json`：新配置、固定版本与输入指纹。
- 同目录下`report.json`、`STOP.json`：首项失败、超时、AC身份与脚本未变核验。
- `captures/mxc/bash.version/`：原始输出与逐项结果。

权限变更与测试先后分开记录。此前的[MXC后端准备失败](EXPERIMENTS-2026-11-29-MXC.md)、[只读研究](RESEARCH-2026-11-30-MXC.md)保持原样，不能合并成一次运行的日志。
