# MXC续测准备研究：2026-11-30

本次只读检查官方MXC 1.0.1源码、SDK及本机条件，没有执行新的沙箱案例，没有修改实验脚本、产品代码、运行时、配置或权限。仅新增来源缓存、只读探测日志及本记录。

结论：本机MXC仍有可测试路径。先解决实验配置中系统Node.js目录的DACL授权前提，再分别测试原版MSYS与固定兼容运行时。之前的`backend_unavailable`发生在后端准备阶段，不能作为已经运行Bash后取得的MSYS兼容性结论。

## 已确认的本机条件

### 1、MXC 1.0.1可选择AppContainer回退层

通过已固定SDK的`getPlatformSupport()`执行官方只读平台探测，退出码0，stderr为空，关键结果：

```json
{
  "isSupported": true,
  "availableMethods": ["processcontainer", "hyperlight"],
  "isolationTier": "appcontainer-dacl"
}
```

本机Windows 11 23H2无法提供本次所需的BaseContainer层，当前SDK也没有编入BFS回退，仍可选择AppContainer与宿主DACL授权的组合。官方探测确认的是可用后端，不保证具体实验配置及目标命令必然成功。

该探测还建议核对两项宿主准备：系统盘根目录元数据访问、`\\Device\\Null`访问。源码将这些检查定义为只读且尽力检测，警告不能直接等同于本轮业务命令已在这些位置失败。

### 2、Node.js目录是本次已知的具体阻塞点

对目录只请求`WRITE_DAC`打开句柄并关闭，没有写入安全描述符：

|目录|WRITE_DAC只读检查结果|
|---|---|
|系统`C:/Program Files/nodejs`|拒绝访问，WinError 5|
|系统`C:/Program Files/Git`|拒绝访问，WinError 5|
|实验目录与工作区|可取得句柄|
|固定独立Python及Hermes源码／虚拟环境目录|可取得句柄|
|Hermes管理的用户目录Git包|可取得句柄|

MXC 1.0.1的`fallback_detector.rs`对策略中需要增补ACL的读写、只读及拒绝路径检查修改权限；已经通过通用AppContainer SID获得足够访问权限的只读路径可跳过增补。`dispatcher.rs`在真正授权时使用匹配的过滤规则。

本机系统Git目录已有通用AppContainer读执行授权，所以不能仅凭其`WRITE_DAC`打开失败就推断它也会阻塞MXC。系统Node.js目录没有相同的通用AppContainer授权，之前的实际错误明确指向该目录。FinShield特定能力SID的授权不等同于MXC新建身份可复用的授权。

### 3、whoami提示来自诊断代码，不是本次启动失败原因

已发布SDK的`dist/diagnostic.js`在导入时执行未限定完整路径的：

```text
whoami /user /fo csv /nh
```

实验运行器会把Git工具目录放到PATH前面，因而可解析到GNU版whoami，出现：

```text
whoami: extra operand ‘/user’
```

该诊断调用被`try/catch`捕获，失败后退回基础诊断管道名；本轮实际阻塞仍是`backend_unavailable`中的DACL权限检查。没有修改SDK来消除这条提示。今后的实验应保留该诊断现象，与后端启动错误分开记录。

## 建议的下一轮准备方式

1. **保留SDK 1.0.1及现有探针。** 不升级SDK、不改现有案例、运行器和适配脚本，保留旧组失败。
2. **在独立实验目录准备Node.js副本。** 固定相同版本，更新新组的Node目标路径及MXC只读策略，让MXC只对实验所有的目录执行其原有DACL准备。避免让这个新组继续申请增补系统Node.js安装目录的ACL。
3. **让适配入口读取新配置。** `backends.mxc`的参数中固定了配置文件路径；必须指向新组的配置，不能只修改Python运行器读取的`paths`，否则MXC仍会读取旧组的`mxc_readonly`。宿主运行SDK的Node与容器内目标Node是两个角色，应分别记录。
4. **明确每项所需运行时与路径。** 新配置中的只读路径应覆盖选定Git、Node、Python、Hermes及实验探针；读写路径仅覆盖新组工作区、临时目录与合成HOME。记录实际PATH和宿主状态，不假设PATH目录天然获得访问权。
5. **先执行最小Bash启动。** 若再次有准备或运行错误，原样保存并停止；不边测边改ACL、PATH、策略、MSYS文件或PE标志。
6. **再按原案例顺序验证Hermes与基础调用。** 输出、退出状态、独立文件、工作目录和目标Bash身份条件维持原样。路径采样证据不足继续单列，不能计通过。

新配置是下一轮独立实验的输入，不覆盖任何已冻结配置。以上准备尚未执行。

## 原版组与兼容组应分别记录

|组|MXC|MSYS运行时|要回答的问题|
|---|---|---|---|
|原版对照|官方1.0.1|完整Git副本中的原版DLL|解决后端准备前提后，原版运行时实际在哪里失败或通过|
|兼容运行时组|相同官方1.0.1|固定上游提交903a845构建的已发布DLL|MSYS运行时适配后，在MXC中能完成哪些路径|

两组尽量采用同一Git版本与相同准备条件。兼容运行时组不能写成MXC官方未修改运行时的开箱结果，也不能因用了与FinShield相同的上游兼容DLL而预先认定它必然失败。上游PR148明确针对MXC／AppContainer；本机必须实测。

当前独立Git副本的只读PE检查：Bash的`DYNAMICBASE=false`、`HIGH_ENTROPY_VA=false`，兼容DLL的`DYNAMICBASE=true`、`HIGH_ENTROPY_VA=false`。本次没有改变任何标志。历史评论提到的ASLR／fork问题应结合固定提交及实际错误判断，不能直接转化成修改EXE的操作。

## 宿主准备的适用范围

官方`wxc-host-prep`提供`prepare-system-drive`及`prepare-null-device`，均涉及宿主状态并需要提升权限。它们分别处理盘符根目录元数据和NUL设备访问，不处理MSYS的绝对命名对象路径，也不等于赋予当前用户修改Node.js安装目录ACL的权限。

本次没有执行这些命令，没有请求UAC，没有更改宿主安全状态。后续若采用官方宿主准备，应单独记录具体操作与前后状态；不能把准备后的环境写成未准备的默认环境。

## 来源与本地证据

- [官方1.0.1的回退检测源码](https://github.com/microsoft/mxc/blob/v1.0.1/src/mxc-sdk/src/backends/process_container/common/fallback_detector.rs)
- [官方1.0.1的后端调度与DACL准备](https://github.com/microsoft/mxc/blob/v1.0.1/src/mxc-sdk/src/backends/process_container/common/dispatcher.rs)
- [官方1.0.1宿主准备说明](https://github.com/microsoft/mxc/blob/v1.0.1/docs/backends/process-container/host-prep.md)
- [官方MSYS问题1061及后续讨论](https://github.com/microsoft/mxc/issues/1061)
- [上游MSYS运行时PR148](https://github.com/git-for-windows/msys2-runtime/pull/148)
- [本轮之前的实际MXC启动错误](EXPERIMENTS-2026-11-29-MXC.md)

官方源码按1.0.1标签对应提交`fda29ac63bc306b7f97f3b86b4b63d44f7f40cf2`检查。来源缓存与平台探测stdout／stderr保留于忽略目录`results/research-mxc-20261130/`。未新增正式实验结果，未发布Issue或修改任何仓库外部状态。
