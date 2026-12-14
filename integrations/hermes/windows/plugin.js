var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// integrations/hermes/windows/desktop/entry.js
import React2, { useEffect } from "react";
import { host, useI18n, useTheme } from "@hermes/plugin-sdk";

// integrations/hermes/windows/desktop/state.js
var state_exports = {};
__export(state_exports, {
  createProtectionStore: () => createProtectionStore,
  projectStatus: () => projectStatus
});
function projectStatus(status) {
  if (!status) return "loading";
  if (status.phase === "restarting") return "exiting";
  if (status.error && !status.phase || status.phase === "unavailable") return "failed";
  if (["preparing_host", "not_prepared", "downloading", "installing", "authorizing", "waiting-authorization", "exiting", "ready"].includes(status.phase)) return status.phase;
  if ((status.currentProtected ?? status.protected) === true) return "protected";
  if (["failed", "cancelled", "reboot-required"].includes(status.phase)) return "failed";
  return "loading";
}
function createProtectionStore(read, protect, later, retry) {
  let snapshot = { status: null, notice: false, pageVisible: false, requesting: false, requestError: void 0 };
  let readySeen = false, reminderSeen, readVersion = 0, requesting = false, refreshing;
  const listeners = /* @__PURE__ */ new Set();
  const publish = (next) => {
    snapshot = next;
    for (const listener of listeners) listener();
  };
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    refresh() {
      if (refreshing) return refreshing;
      const version = ++readVersion;
      refreshing = (async () => {
        let status;
        try {
          status = await read();
        } catch (error) {
          status = { error: error.message };
        }
        if (version !== readVersion) return;
        const ready = status.phase === "ready";
        const canConfirm = ready;
        const notice = canConfirm && !status.reminderDismissed ? !readySeen || reminderSeen !== status.reminderId || snapshot.notice : false;
        if (canConfirm) {
          readySeen = true;
          reminderSeen = status.reminderId;
        } else if (["starting", "installing", "authorizing", "protected"].includes(status.phase)) readySeen = false;
        publish({ ...snapshot, status, notice, requesting: requesting && snapshot.requesting });
      })().finally(() => {
        refreshing = void 0;
      });
      return refreshing;
    },
    async retry() {
      if (snapshot.requesting) return;
      publish({ ...snapshot, requesting: true, requestError: void 0 });
      try {
        await retry();
        await this.refresh();
      } catch (error) {
        publish({ ...snapshot, requestError: error.message });
      } finally {
        publish({ ...snapshot, requesting: false });
      }
    },
    dismiss() {
      publish({ ...snapshot, notice: false, requestError: void 0 });
      return Promise.resolve(later?.()).catch((error) => {
        publish({ ...snapshot, requestError: error.message });
      });
    },
    showPage(pageVisible) {
      publish({ ...snapshot, pageVisible });
    },
    async protect() {
      if (snapshot.requesting) return;
      readVersion++;
      requesting = true;
      publish({ ...snapshot, requesting: true, requestError: void 0, notice: false });
      try {
        const result = await protect(snapshot.status?.requestedRelease);
        readVersion++;
        return result;
      } catch (error) {
        publish({ ...snapshot, requesting: false, requestError: error.message });
        throw error;
      } finally {
        requesting = false;
      }
    }
  };
}

// integrations/hermes/windows/desktop/feedback.js
var feedback_exports = {};
__export(feedback_exports, {
  feedbackUrl: () => feedbackUrl
});
var copy = {
  zh: {
    unknown: "\u672A\u83B7\u53D6",
    pluginVersion: "\u63D2\u4EF6\u7248\u672C",
    pageVersion: "\u9875\u9762\u7248\u672C",
    hermesVersion: "Hermes\u7248\u672C",
    os: "\u64CD\u4F5C\u7CFB\u7EDF",
    arch: "\u8FD0\u884C\u67B6\u6784",
    source: "\u5165\u53E3",
    discover: "\u53D1\u73B0\u8BE6\u60C5\u9875",
    protection: "\u9632\u62A4\u9875",
    state: "\u5F53\u524D\u72B6\u6001",
    protected: "\u5F53\u524D\u9632\u62A4",
    enabled: "\u5DF2\u5F00\u542F",
    disabled: "\u672A\u5F00\u542F",
    nativeVersion: "\u5F53\u524D\u539F\u751F\u7EC4\u4EF6\u7248\u672C",
    stage: "\u5931\u8D25\u9636\u6BB5",
    code: "\u9519\u8BEF\u7801",
    report: "\u95EE\u9898\u53CD\u9988",
    separator: "\uFF1A",
    windows: (value) => `Windows\uFF08\u7CFB\u7EDF\u6784\u5EFA ${value}\uFF09`,
    supported: "Windows\uFF08\u63D2\u4EF6\u9002\u7528\u5E73\u53F0\uFF1B\u5B9E\u9645\u7CFB\u7EDF\u7248\u672C\u672A\u83B7\u53D6\uFF09",
    phases: {
      starting: "\u6B63\u5728\u8FDE\u63A5",
      downloading: "\u6B63\u5728\u4E0B\u8F7D",
      installing: "\u6B63\u5728\u5B89\u88C5",
      authorizing: "\u6B63\u5728\u51C6\u5907\u9632\u62A4",
      ready: "\u7B49\u5F85\u9000\u51FA\u540E\u624B\u52A8\u91CD\u65B0\u6253\u5F00",
      protected: "\u9632\u62A4\u5DF2\u5F00\u542F",
      failed: "\u672A\u5B8C\u6210",
      cancelled: "\u5DF2\u53D6\u6D88",
      "reboot-required": "\u9700\u8981\u7CFB\u7EDF\u91CD\u542F",
      exiting: "\u6B63\u5728\u9000\u51FA"
    }
  },
  en: {
    unknown: "Unavailable",
    pluginVersion: "Plugin version",
    pageVersion: "Page version",
    hermesVersion: "Hermes version",
    os: "OS",
    arch: "Architecture",
    source: "Source",
    discover: "Discover details",
    protection: "Protection page",
    state: "Current state",
    protected: "Current protection",
    enabled: "Enabled",
    disabled: "Disabled",
    nativeVersion: "Current native version",
    stage: "Failure stage",
    code: "Error code",
    report: "Problem report",
    separator: ": ",
    windows: (value) => `Windows (system build ${value})`,
    supported: "Windows (supported platform; actual system version unavailable)",
    phases: {
      starting: "Connecting",
      downloading: "Downloading",
      installing: "Installing",
      authorizing: "Preparing protection",
      ready: "Close and reopen manually",
      protected: "Protection enabled",
      failed: "Incomplete",
      cancelled: "Cancelled",
      "reboot-required": "System restart required",
      exiting: "Exiting"
    }
  }
};
function feedbackUrl({ version: pluginVersion, status = {}, source = "protection", language = "zh" } = {}) {
  const locale = language === "en" ? "en" : "zh", t = copy[locale], unknown = t.unknown;
  const version = (value) => typeof value === "string" && value.length <= 64 && /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(value) ? value : unknown;
  const phase = (value) => Object.hasOwn(t.phases, value) ? t.phases[value] : unknown;
  const environment = status?.feedback ?? {};
  const release = typeof environment.osRelease === "string" && environment.osRelease.length <= 32 && /^\d+(?:\.\d+){1,3}$/.test(environment.osRelease) ? environment.osRelease : unknown;
  const architecture = ["x64", "arm64", "ia32", "arm"].includes(environment.arch) ? environment.arch : unknown;
  const rows = [
    [source === "discover" ? t.pageVersion : t.pluginVersion, version(environment.pluginVersion ?? pluginVersion)],
    [t.hermesVersion, version(environment.hermesVersion)],
    [t.os, environment.platform === "win32" ? t.windows(release) : source === "discover" ? t.supported : unknown],
    [t.arch, architecture],
    [t.source, source === "discover" ? t.discover : t.protection],
    [t.state, phase(status?.phase)],
    [t.protected, status?.currentProtected === true ? t.enabled : status?.currentProtected === false ? t.disabled : unknown]
  ];
  if (status?.currentRelease) rows.push([t.nativeVersion, version(status.currentRelease)]);
  if (status?.phase === "failed" || status?.nativeSetup?.code) {
    const code = status?.nativeSetup?.code;
    rows.push(
      [t.stage, phase(status?.nativeSetup?.phase ?? status?.phase)],
      [t.code, Number.isSafeInteger(code) ? String(code) : unknown]
    );
  }
  const environmentText = rows.map(([key, value]) => key + t.separator + value).join("\n");
  const url = new URL("https://github.com/finogeeks/finsafe/issues/new");
  url.searchParams.set("template", `plugin_feedback_${locale}.yml`);
  url.searchParams.set("title", "[FinShield Hermes] " + t.report);
  url.searchParams.set("plugin", "FinShield Hermes (@finogeeks2026/finshield-hermes)");
  url.searchParams.set("environment", environmentText);
  return url.href;
}

// integrations/hermes/windows/desktop/page.js
import React from "react";
var BRAND_LOGO = "data:image/png;base64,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";
var h = React.createElement;
var { projectStatus: projectStatus2, createProtectionStore: createProtectionStore2 } = state_exports;
var { feedbackUrl: feedbackUrl2 } = feedback_exports;
var PRODUCT_URL = "https://finaios.ai/zh-hans/products/finshield/";
var DOWNLOAD_URL = "https://github.com/finogeeks/finsafe/releases/latest";
var zh = {
  title: "FinShield",
  loading: "\u6B63\u5728\u8BFB\u53D6\u9632\u62A4\u72B6\u6001",
  loadingFirst: "\u6B63\u5728\u8FDE\u63A5FinShield",
  loadingSecond: "",
  loadingBody: "\u8BF7\u7A0D\u5019\uFF0C\u9632\u62A4\u72B6\u6001\u4EE5\u672C\u6B21\u8BFB\u53D6\u7ED3\u679C\u4E3A\u51C6",
  installingFirst: "\u6B63\u5728\u5B89\u88C5\u9632\u62A4\u7EC4\u4EF6",
  installingSecond: "",
  installingBody: "Hermes\u53EF\u7167\u5E38\u4F7F\u7528\uFF0C\u5B89\u88C5\u5B8C\u6210\u540E\u5C06\u7EE7\u7EED\u51C6\u5907\u9632\u62A4\u3002",
  downloadingFirst: "\u6B63\u5728\u4E0B\u8F7D\u66F4\u65B0\u5305",
  downloadingSecond: "",
  downloadingBody: "Hermes\u53EF\u7167\u5E38\u4F7F\u7528\uFF0C\u4E0B\u8F7D\u5B8C\u6210\u540E\u5C06\u7EE7\u7EED\u5B89\u88C5\u3002",
  authorizing: "\u6B63\u5728\u51C6\u5907\u9632\u62A4",
  installing: "\u6B63\u5728\u5B89\u88C5\u9632\u62A4\u7EC4\u4EF6",
  authorizingFirst: "\u9996\u6B21\u8BBE\u597D\u5B89\u5168\u8FB9\u754C\uFF0C\u65E5\u5E38\u6253\u5F00\u76F4\u63A5\u7528",
  authorizingSecond: "",
  authorizingBody: "\u4E3AHermes\u914D\u7F6E\u5B89\u5168\u9694\u79BB\u89C4\u5219\uFF0C\u7EA6\u675FAI\u5BF9\u7535\u8111\u7684\u8BBF\u95EE\u4E0E\u64CD\u4F5C\u3002\u5B8C\u6210\u540E\uFF0C\u65E5\u5E38\u542F\u52A8\u65E0\u9700\u91CD\u590D\u51C6\u5907\u3002",
  authorizationTitle: "\u4E3A\u4EC0\u4E48\u9700\u8981\u7BA1\u7406\u5458\u786E\u8BA4",
  authorizationBody: "FinShield\u9700\u8981\u7BA1\u7406\u5458\u6743\u9650\u6765\u914D\u7F6EWindows\u9694\u79BB\u89C4\u5219\uFF0C\u8BA9Hermes\u6309\u8BBE\u5B9A\u7684\u8BBF\u95EE\u8FB9\u754C\u8FD0\u884C",
  authorizationAction: "\u51FA\u73B0Windows\u6743\u9650\u63D0\u793A\u65F6\uFF0C\u6838\u5BF9\u7A0B\u5E8F\u4FE1\u606F\u540E\u9009\u62E9\u201C\u662F\u201D\u3002",
  notProtected: "\u5F53\u524D\u4F1A\u8BDD\u5C1A\u672A\u53D7\u4FDD\u62A4",
  updating: "\u6B63\u5728\u51C6\u5907\u66F4\u65B0",
  updatingFirst: "\u8BA9AI\u505A\u4E8B\uFF0C\u522B\u8BA9\u5B83\u60F9\u4E8B",
  updatingSecond: "",
  updatingBody: "\u5B89\u88C5\u5E76\u914D\u7F6E\u65B0\u7248\u672C\u9632\u62A4\uFF0C\u5B8C\u6210\u540E\u4F1A\u63D0\u9192\u4F60\u5E94\u7528\u66F4\u65B0\u3002",
  updateTitle: "\u66F4\u65B0\u671F\u95F4\u9700\u8981\u505A\u4EC0\u4E48",
  updateBody: "\u5148\u5B89\u88C5\u63D2\u4EF6\uFF0C\u518D\u5B89\u88C5FinShield\uFF0C\u4E0B\u6B21\u6253\u5F00\u65F6\u52A0\u8F7D\u65B0\u7248",
  updateAction: "\u51FA\u73B0Windows\u6743\u9650\u63D0\u793A\u65F6\uFF0C\u6838\u5BF9\u7A0B\u5E8F\u4FE1\u606F\u540E\u9009\u62E9\u201C\u662F\u201D\u3002",
  updateReady: "\u66F4\u65B0\u5DF2\u5B89\u88C5",
  updateReadyFirst: "\u65B0\u7248\u672C\u5DF2\u5B89\u88C5\uFF0C\u4E0B\u6B21\u6253\u5F00\u751F\u6548",
  updateReadySecond: "",
  updateReadyBody: "\u63D2\u4EF6\u548CFinShield\u5DF2\u5B89\u88C5\u3002\u9000\u51FAHermes\u540E\uFF0C\u8BF7\u624B\u52A8\u91CD\u65B0\u6253\u5F00\u4EE5\u751F\u6548\u3002",
  currentProtected: "\u5F53\u524D\u4F1A\u8BDD\u5DF2\u53D7\u4FDD\u62A4",
  authorizationPending: "\u76EE\u6807\u6388\u6743\u5F85\u5B8C\u6210",
  downloading: "\u6B63\u5728\u4E0B\u8F7D\u66F4\u65B0\u5305",
  ready: "\u9632\u62A4\u5DF2\u5C31\u7EEA",
  readyFirst: "\u51C6\u5907\u5C31\u7EEA\uFF0C\u91CD\u65B0\u6253\u5F00\u540E\u5F00\u542F\u9632\u62A4",
  readySecond: "",
  readyBody: "\u8BF7\u5148\u4FDD\u5B58\u5DE5\u4F5C\u5E76\u9000\u51FAHermes\uFF0C\u7136\u540E\u624B\u52A8\u91CD\u65B0\u6253\u5F00\u4EE5\u542F\u7528\u51C6\u5907\u597D\u7684\u9632\u62A4\u3002",
  exitTitle: "\u4E3A\u4EC0\u4E48\u9700\u8981\u91CD\u65B0\u6253\u5F00",
  exitBody: "\u51C6\u5907\u5B8C\u6210\u4E0D\u4F1A\u6539\u53D8\u5F53\u524D\u4F1A\u8BDD\u3002\u4E0B\u6B21\u6B63\u5E38\u542F\u52A8\u65F6\u542F\u7528\u9632\u62A4\u3002",
  exitAction: "\u73B0\u5728\u9000\u51FA\uFF0C\u6216\u9009\u62E9\u201C\u7A0D\u540E\u201D\u7EE7\u7EED\u5DE5\u4F5C\u3002\u9000\u51FA\u540E\u9700\u8981\u624B\u52A8\u91CD\u65B0\u6253\u5F00\u3002",
  protected: "\u9632\u62A4\u5DF2\u5F00\u542F",
  protectedFirst: "\u8BA9AI\u505A\u4E8B\uFF0C\u522B\u8BA9\u5B83\u60F9\u4E8B",
  protectedSecond: "",
  protectedBody: "",
  exiting: "\u6B63\u5728\u9000\u51FAHermes",
  exitingFirst: "\u6B63\u5728\u9000\u51FAHermes",
  exitingSecond: "\u9000\u51FA\u540E\u8BF7\u624B\u52A8\u91CD\u65B0\u6253\u5F00",
  exitingBody: "\u9000\u51FA\u540E\uFF0C\u8BF7\u4ECE\u539F\u5165\u53E3\u624B\u52A8\u91CD\u65B0\u6253\u5F00\u3002",
  failed: "\u51C6\u5907\u672A\u5B8C\u6210",
  failedFirst: "\u9632\u62A4\u51C6\u5907\u672A\u5B8C\u6210",
  failedSecond: "",
  failedBody: "Hermes\u53EF\u4EE5\u7EE7\u7EED\u4F7F\u7528\u3002\u8BF7\u67E5\u770B\u4E0B\u65B9\u539F\u56E0\uFF0C\u6216\u5411\u6211\u4EEC\u53CD\u9988\u3002",
  cancelled: "\u6388\u6743\u672A\u5B8C\u6210",
  cancelledFirst: "\u8FD9\u6B21\u6388\u6743\u672A\u5B8C\u6210",
  cancelledSecond: "",
  cancelledBody: "Hermes\u4ECD\u53EF\u7EE7\u7EED\u4F7F\u7528",
  cancelledTitle: "\u4E3A\u4EC0\u4E48\u6CA1\u6709\u5B8C\u6210",
  cancelledExplanation: "\u8FD9\u6B21\u6388\u6743\u64CD\u4F5C\u5DF2\u53D6\u6D88",
  cancelledAction: "\u5B8C\u6210\u6388\u6743\u540E\uFF0C\u9009\u62E9\u5F00\u542F\u9632\u62A4\uFF0C\u4F7F\u8BBF\u95EE\u9650\u5236\u751F\u6548",
  privacy: "\u9690\u79C1\u522B\u4E71\u78B0",
  privacyBody: "\u7EA6\u675F\u6444\u5F55\u548C\u622A\u5C4F\u64CD\u4F5C",
  interaction: "\u7535\u8111\u522B\u4E71\u63A7",
  interactionBody: "\u9650\u5236\u7A97\u53E3\u548C\u9F20\u6807\u5E72\u6270",
  system: "\u7CFB\u7EDF\u522B\u4E71\u6539",
  systemBody: "\u9650\u5236\u8FDB\u7A0B\u4E0E\u7CFB\u7EDF\u6539\u52A8",
  data: "\u6570\u636E\u522B\u4E71\u52A8",
  dataBody: "\u4FDD\u62A4\u654F\u611F\u76EE\u5F55\u548C\u6587\u4EF6",
  about: "\u4E86\u89E3 FinShield",
  aboutUrl: "https://finaios.ai/zh-hans/products/finshield/",
  arena: "\u4E86\u89E3 FinShield \u5982\u4F55\u4FDD\u62A4\u4F60",
  arenaUrl: "https://safety.finaios.ai/",
  productLink: "\u8BBF\u95EEFinShield\u5B98\u7F51\uFF08\u65B0\u7A97\u53E3\u6253\u5F00\uFF09",
  work: "\u8FD4\u56DEHermes\uFF0C\u7EE7\u7EED\u5DE5\u4F5C",
  startWork: "\u8FD4\u56DEHermes\uFF0C\u5F00\u59CB\u5DE5\u4F5C",
  progress: "\u67E5\u770B\u51C6\u5907\u6B65\u9AA4",
  installed: "\u63D2\u4EF6\u5B89\u88C5\u5B8C\u6210",
  nativePreparing: "\u6B63\u5728\u914D\u7F6E\u5B89\u5168\u6743\u9650",
  waiting: "\u51C6\u5907\u5B8C\u6210\u540E\uFF0C\u8BF7\u9000\u51FA\u5E76\u624B\u52A8\u91CD\u65B0\u6253\u5F00\u5E94\u7528",
  resume: "\u53EF\u4EE5\u7EE7\u7EED\u5DE5\u4F5C\uFF1B\u51C6\u5907\u5B8C\u6210\u540E\u8BF7\u9000\u51FA\u5E76\u624B\u52A8\u91CD\u65B0\u6253\u5F00\u3002",
  exitReminder: "\u8BF7\u5148\u4FDD\u5B58\u5DE5\u4F5C\u3002\u6B64\u64CD\u4F5C\u5C06\u9000\u51FA\u5E94\u7528\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u91CD\u65B0\u6253\u5F00\u3002",
  failureReason: "\u672A\u5B8C\u6210\u7684\u539F\u56E0",
  updateFailure: "\u672C\u6B21\u66F4\u65B0\u672A\u5B8C\u6210",
  feedback: "\u53CD\u9988\u95EE\u9898 \u2197",
  feedbackLanguage: "zh",
  exit: "\u9000\u51FAHermes",
  later: "\u7A0D\u540E",
  laterExit: "\u7A0D\u540E",
  details: "\u67E5\u770B\u8BE6\u60C5",
  noticeTitle: "\u9632\u62A4\u5DF2\u5C31\u7EEA\uFF0C\u4E0B\u6B21\u6253\u5F00\u751F\u6548",
  noticeBody: "\u8BF7\u5148\u4FDD\u5B58\u5DE5\u4F5C\u5E76\u9000\u51FA\u5E94\u7528\uFF0C\u7136\u540E\u624B\u52A8\u91CD\u65B0\u6253\u5F00\u3002",
  refresh: "\u91CD\u65B0\u8BFB\u53D6\u72B6\u6001",
  setupFailed: "\u7EC4\u4EF6\u5B89\u88C5\u5931\u8D25\uFF0C\u9519\u8BEF\u7801",
  jobFailure: "\u4F1A\u8BDD\u8FDB\u7A0B\u7BA1\u7406\u672A\u5B8C\u6210",
  jobFailureBody: "\u672A\u80FD\u5C06Hermes\u52A0\u5165FinShield\u7684\u4F1A\u8BDD\u8FDB\u7A0B\u7EC4\uFF0C\u6388\u6743\u8FDB\u5EA6\u4E0E\u6B64\u9519\u8BEF\u5206\u522B\u663E\u793A",
  technicalDetails: "\u6280\u672F\u8BE6\u60C5",
  afterExit: "\u5F00\u542F\u540E\u751F\u6548",
  marketUpdate: "\u66F4\u65B0\u5230",
  marketInstalled: "\u5DF2\u5B89\u88C5",
  marketNewer: "\u5DF2\u5B89\u88C5\u8F83\u65B0\u7248\u672C",
  marketConfirm: "\u66F4\u65B0FinShield",
  marketFrom: "\u5F53\u524D\u7248\u672C",
  marketSource: "\u4E0B\u8F7D\u6E90",
  marketStart: "\u5F00\u59CB\u66F4\u65B0",
  marketUpdating: "\u6B63\u5728\u66F4\u65B0\u63D2\u4EF6",
  marketDone: "\u63D2\u4EF6\u5305\u5DF2\u66F4\u65B0\u3002\u9632\u62A4\u72B6\u6001\u8BF7\u67E5\u770B\u9632\u62A4\u9875\u3002",
  marketFailed: "\u63D2\u4EF6\u66F4\u65B0\u672A\u5B8C\u6210",
  marketClose: "\u5173\u95ED",
  marketCancel: "\u53D6\u6D88",
  migrationNotice: "finshield 0.10.50 \u7528\u6237\uFF1A\u5728Hermes\u4E2D\u5378\u8F7D\u65E7\u63D2\u4EF6 \u2192 \u5B89\u88C5 finshield-hermes \u2192 \u6309\u63D0\u793A\u91CD\u542F\u3002"
};
var en = {
  title: "FinShield",
  loading: "Reading protection status",
  loadingFirst: "Connecting to FinShield",
  loadingSecond: "",
  loadingBody: "Please wait for the current session status",
  installingFirst: "Installing protection components",
  installingSecond: "",
  installingBody: "You can keep using Hermes while installation continues.",
  downloadingFirst: "Downloading the update",
  downloadingSecond: "",
  downloadingBody: "You can keep using Hermes while the download continues.",
  authorizing: "Preparing protection",
  installing: "Installing protection components",
  authorizingFirst: "Set boundaries once. Reuse them every day.",
  authorizingSecond: "",
  authorizingBody: "Configure isolation rules for Hermes to limit AI access and actions on your computer. Daily launches reuse this setup.",
  authorizationTitle: "Why administrator consent is needed",
  authorizationBody: "FinShield needs administrator permission to configure Windows isolation rules so Hermes runs within the selected access boundaries",
  authorizationAction: "If Windows asks for permission, check the program details, then select Yes.",
  notProtected: "Current session is not protected yet",
  updating: "Preparing an update",
  updatingFirst: "Let AI work. Keep trouble out.",
  updatingSecond: "",
  updatingBody: "Installing and configuring protection. We will notify you when the update is ready.",
  updateTitle: "What to do during the update",
  updateBody: "Install the plugin, then FinShield. The next normal start loads the update.",
  updateAction: "If Windows asks for permission, check the program details, then select Yes.",
  updateReady: "Update installed",
  updateReadyFirst: "Update installed. Applies on the next start.",
  updateReadySecond: "",
  updateReadyBody: "The plugin and FinShield update are installed. Exit Hermes, then open it manually to apply them.",
  currentProtected: "Current session is protected",
  authorizationPending: "Target authorization pending",
  downloading: "Downloading the update",
  ready: "Protection ready",
  readyFirst: "Ready. Close and reopen manually to enable protection.",
  readySecond: "",
  readyBody: "Save your work, exit Hermes, then open it manually to use the prepared protection.",
  exitTitle: "Why close and reopen?",
  exitBody: "Preparation does not change this session. The next normal start uses the prepared protection.",
  exitAction: "Exit now, or choose Later to keep working. Open the application manually after exit.",
  protected: "Protection is enabled",
  protectedFirst: "Let AI work. Keep trouble out.",
  protectedSecond: "",
  protectedBody: "",
  exiting: "Exiting Hermes",
  exitingFirst: "Exiting Hermes",
  exitingSecond: "Open the application manually after exit",
  exitingBody: "After exit, open the application manually from its normal entry.",
  failed: "Setup incomplete",
  failedFirst: "Protection setup is incomplete",
  failedSecond: "",
  failedBody: "You can keep using Hermes. See the reason below or report the issue.",
  cancelled: "Authorization incomplete",
  cancelledFirst: "Authorization did not finish",
  cancelledSecond: "",
  cancelledBody: "You can keep using Hermes",
  cancelledTitle: "Why preparation did not finish",
  cancelledExplanation: "This authorization attempt was cancelled",
  cancelledAction: "Complete authorization, then enable protection to apply the access boundaries.",
  privacy: "Privacy",
  privacyBody: "Limit recording & screenshots.",
  interaction: "Controls",
  interactionBody: "Limit window & mouse use.",
  system: "System",
  systemBody: "Limit processes & settings.",
  data: "Data",
  dataBody: "Protect sensitive files.",
  about: "About FinShield",
  aboutUrl: "https://finaios.ai/en/products/finshield/",
  arena: "See how FinShield protects you",
  arenaUrl: "https://safety.finaios.ai/",
  productLink: "Visit the FinShield website (opens in a new window)",
  work: "Continue working in Hermes",
  startWork: "Start working in Hermes",
  progress: "View setup steps",
  installed: "Plugin installed",
  nativePreparing: "Configuring security permissions",
  waiting: "When preparation finishes, exit and reopen manually",
  resume: "Keep working while preparation continues. Close and reopen manually when ready.",
  exitReminder: "Save your work first. This action exits the application and does not reopen it.",
  failureReason: "Why setup did not finish",
  updateFailure: "Update did not finish",
  feedback: "Report a problem \u2197",
  feedbackLanguage: "en",
  exit: "Exit Hermes",
  later: "Later",
  laterExit: "Later",
  details: "View details",
  noticeTitle: "Protection ready; applies on the next start",
  noticeBody: "Save your work, exit the application, then open it manually.",
  refresh: "Read status again",
  setupFailed: "Component installation failed with code",
  jobFailure: "Session process management is incomplete",
  jobFailureBody: "Hermes could not join the FinShield session process group; authorization progress is shown separately",
  technicalDetails: "Technical details",
  afterExit: "Protection starts when enabled",
  marketUpdate: "Update to",
  marketInstalled: "Installed",
  marketNewer: "A newer version is installed",
  marketConfirm: "Update FinShield",
  marketFrom: "Current version",
  marketSource: "Download source",
  marketStart: "Start update",
  marketUpdating: "Updating plugin",
  marketDone: "The plugin package is updated. Check the protection page for its status.",
  marketFailed: "Plugin update did not finish",
  marketClose: "Close",
  marketCancel: "Cancel",
  migrationNotice: "Using finshield 0.10.50? In Hermes: uninstall the old plugin \u2192 install finshield-hermes \u2192 exit when prompted."
};
Object.assign(zh, {
  networkTitle: "\u7F51\u7EDC\u8BBF\u95EE\u63A7\u5236",
  networkBody: "FinShield \u652F\u6301\u63A7\u5236 Hermes \u7684\u7F51\u7EDC\u884C\u4E3A\uFF0C\u5305\u62EC\u5141\u8BB8\u6216\u7981\u6B62\u5B83\u8BBF\u95EE\u6307\u5B9A\u7684\u7F51\u7AD9\u3001\u6A21\u578B\u63A5\u53E3\u548C\u5176\u4ED6\u7F51\u7EDC\u670D\u52A1\u3002\u4F8B\u5982\uFF0C\u53EA\u5141\u8BB8\u8FDE\u63A5\u5DE5\u4F5C\u6240\u9700\u7684\u6A21\u578B\u670D\u52A1\u548C\u4EE3\u7801\u4ED3\u5E93\uFF0C\u963B\u6B62\u8BBF\u95EE\u5176\u4ED6\u7F51\u7EDC\u5730\u5740\u3002",
  networkAvailability: "\u8FD9\u9879\u529F\u80FD\u76EE\u524D\u9700\u8981\u5728 FinShield \u4E2A\u4EBA\u7248\u4E2D\u914D\u7F6E\u4F7F\u7528\u3002\u63D2\u4EF6\u6682\u4E0D\u652F\u6301\uFF0C\u8BF7\u4E0B\u8F7D\u4E2A\u4EBA\u7248\u4F53\u9A8C\u3002",
  networkDownload: "\u4E0B\u8F7D FinShield \u4E2A\u4EBA\u7248 \u2197",
  startupNoticeTitle: "\u542F\u52A8\u63D0\u793A",
  startupNotice: "\u542F\u7528\u672C\u63D2\u4EF6\u540E\uFF0C\u6BCF\u6B21\u542F\u52A8 Hermes\uFF0C\u7A97\u53E3\u90FD\u4F1A\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u4E00\u6B21\uFF0C\u4EE5\u8FDB\u5165\u53D7\u4FDD\u62A4\u73AF\u5883\u3002\u9000\u51FA\u7A97\u53E3\u540E\uFF0C\u53D7\u4FDD\u62A4\u540E\u53F0\u4F1A\u7EE7\u7EED\u8FD0\u884C\u3002",
  directStartNotice: "\u5982\u9700\u907F\u514D\u8FD9\u6B21\u7A97\u53E3\u91CD\u5F00\uFF0C\u5E76\u4F7F\u7528\u66F4\u591A\u5B89\u5168\u7BA1\u7406\u529F\u80FD\uFF0C\u8BF7\u4E0B\u8F7D FinShield \u4E2A\u4EBA\u7248\uFF0C\u901A\u8FC7\u4E2A\u4EBA\u7248\u76F4\u63A5\u542F\u52A8 Hermes\u3002",
  downloadFinSAFE: "\u4E0B\u8F7D FinShield \u4E2A\u4EBA\u7248",
  preparing_host: "\u6B63\u5728\u542F\u52A8\u53D7\u4FDD\u62A4\u540E\u53F0",
  preparing_hostFirst: "\u6B63\u5728\u542F\u52A8\u53D7\u4FDD\u62A4\u540E\u53F0",
  preparing_hostSecond: "",
  preparing_hostBody: "\u5F53\u524D\u7A97\u53E3\u4ECD\u53EF\u4F7F\u7528\u3002\u540E\u53F0\u5C31\u7EEA\u540E\uFF0CHermes \u5C06\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u3002",
  not_prepared: "\u9632\u62A4\u5C1A\u672A\u51C6\u5907",
  not_preparedFirst: "\u9632\u62A4\u5C1A\u672A\u51C6\u5907",
  not_preparedSecond: "",
  not_preparedBody: "\u53EF\u4EE5\u7EE7\u7EED\u4F7F\u7528 Hermes\u3002\u82E5\u81EA\u52A8\u51C6\u5907\u672A\u5B8C\u6210\uFF0C\u8BF7\u9009\u62E9\u201C\u91CD\u8BD5\u51C6\u5907\u201D\u3002",
  currentVersion: "\u5F53\u524D\u9632\u62A4\u7248\u672C",
  targetVersion: "\u76EE\u6807\u9632\u62A4\u7248\u672C",
  unknownVersion: "\u5C1A\u672A\u786E\u8BA4",
  loadedPlugin: "\u5F53\u524D\u63D2\u4EF6\u7248\u672C",
  retryProtection: "\u91CD\u8BD5\u9632\u62A4\u5207\u6362",
  readyFirst: "\u9632\u62A4\u5DF2\u5C31\u7EEA",
  readyBody: "\u8BF7\u5148\u7B49\u5F85\u5F53\u524D\u4EFB\u52A1\u5B8C\u6210\uFF0C\u518D\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D\u4EE5\u5F00\u542F\u9632\u62A4\u3002",
  exit: "\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E",
  exiting: "\u6B63\u5728\u5F00\u542F\u9632\u62A4",
  exitingFirst: "\u6B63\u5728\u5F00\u542F\u9632\u62A4",
  exitingSecond: "",
  exitingBody: "Hermes \u5C06\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\uFF0C\u4EE5\u8FDE\u63A5\u53D7\u4FDD\u62A4\u7684\u540E\u53F0\u3002\u8BF7\u5148\u5B8C\u6210\u5F53\u524D\u4EFB\u52A1\u3002",
  enablingProgress: "\u6B63\u5728\u542F\u52A8\u5E76\u8FDE\u63A5\u53D7\u4FDD\u62A4\u7684\u540E\u53F0\uFF0C\u8BF7\u7A0D\u5019\u3002\u5B8C\u6210\u540E\u9875\u9762\u4F1A\u81EA\u52A8\u66F4\u65B0\u3002",
  pluginUpdate: "\u66F4\u65B0\u63D2\u4EF6",
  pluginUpdateHint: "\u6253\u5F00 Hermes \u7684 FinShield \u5347\u7EA7\u9762\u677F",
  exitTitle: "\u5982\u4F55\u5F00\u542F\u9632\u62A4",
  exitBody: "\u51C6\u5907\u5B8C\u6210\u540E\uFF0C\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D\u3002Hermes \u5C06\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\u7A97\u53E3\uFF0C\u8FDB\u5165\u53D7\u4FDD\u62A4\u7684\u8FD0\u884C\u73AF\u5883\u3002",
  exitReminder: "\u8BF7\u5148\u7B49\u5F85\u5F53\u524D\u4EFB\u52A1\u5B8C\u6210\u3002\u540E\u53F0\u5C31\u7EEA\u540E\uFF0CHermes \u5C06\u5173\u95ED\u5E76\u91CD\u65B0\u6253\u5F00\uFF1B\u5386\u53F2\u8BB0\u5F55\u4FDD\u7559\u3002",
  exitAction: "\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D\uFF0C\u6216\u9009\u62E9\u201C\u7A0D\u540E\u201D\u7EE7\u7EED\u5DE5\u4F5C\u3002",
  resume: "\u53EF\u4EE5\u7EE7\u7EED\u5DE5\u4F5C\uFF1B\u51C6\u5907\u5B8C\u6210\u540E\u518D\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D\u3002",
  waiting: "\u51C6\u5907\u5B8C\u6210\u540E\uFF0C\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D",
  afterExit: "\u5F00\u542F\u9632\u62A4\u540E\u751F\u6548",
  updateReadyFirst: "\u65B0\u7248\u9632\u62A4\u5DF2\u5C31\u7EEA",
  updateReadyBody: "\u65B0\u7248\u9632\u62A4\u5DF2\u51C6\u5907\u5B8C\u6210\u3002\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D\u540E\u751F\u6548\u3002",
  updateBody: "\u51C6\u5907\u5B8C\u6210\u540E\uFF0C\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D\u4EE5\u5E94\u7528\u65B0\u7248\u9632\u62A4\u3002",
  noticeTitle: "\u9632\u62A4\u5DF2\u5C31\u7EEA",
  noticeBody: "\u8BF7\u5148\u7B49\u5F85\u5F53\u524D\u4EFB\u52A1\u5B8C\u6210\uFF0C\u518D\u9009\u62E9\u201C\u4FDD\u62A4\u5F53\u524D\u914D\u7F6E\u201D\u3002",
  retry: "\u91CD\u8BD5\u51C6\u5907",
  migrationNotice: ""
});
Object.assign(en, {
  networkTitle: "Network access control",
  networkBody: "FinShield can control Hermes network access, allowing or blocking connections to specified websites, model APIs and other network services. For example, allow only the model services and code repositories needed for work, and block other network addresses.",
  networkAvailability: "Configure and use this feature in FinShield Personal. The plugin does not support it yet. Download the Personal edition to try it.",
  networkDownload: "Download FinShield Personal \u2197",
  startupNoticeTitle: "Startup notice",
  startupNotice: "Each time you start Hermes with this plugin enabled, its window closes and reopens once to enter the protected environment. The protected backend keeps running after you exit the window.",
  directStartNotice: "To avoid this window restart and use more security management features, download FinShield Personal and start Hermes directly through it.",
  downloadFinSAFE: "Download FinShield Personal",
  preparing_host: "Starting the protected backend",
  preparing_hostFirst: "Starting the protected backend",
  preparing_hostSecond: "",
  preparing_hostBody: "You can keep using this window. Hermes will close and reopen when the backend is ready.",
  not_prepared: "Protection is not prepared",
  not_preparedFirst: "Protection is not prepared",
  not_preparedSecond: "",
  not_preparedBody: "You can keep using Hermes. If automatic preparation did not finish, select Retry preparation.",
  currentVersion: "Current protection version",
  targetVersion: "Target protection version",
  unknownVersion: "Not confirmed",
  loadedPlugin: "Loaded plugin version",
  retryProtection: "Retry protection",
  readyFirst: "Protection is ready",
  readyBody: "Finish current tasks, then select Protect this profile to enable protection.",
  exit: "Protect this profile",
  exiting: "Enabling protection",
  exitingFirst: "Enabling protection",
  exitingSecond: "",
  exitingBody: "Hermes will close and reopen to connect to the protected backend. Finish current tasks first.",
  enablingProgress: "Starting and connecting to the protected backend. This page will update automatically when ready.",
  pluginUpdate: "Update",
  pluginUpdateHint: "Open FinShield updates in Hermes",
  exitTitle: "How to enable protection",
  exitBody: "Select Protect this profile when preparation finishes. Hermes closes and reopens its window in the protected environment.",
  exitReminder: "Finish current tasks first. Hermes will close and reopen when the backend is ready. Your history stays available.",
  exitAction: "Select Protect this profile, or Later to keep working.",
  resume: "You can keep working. Select Protect this profile when preparation finishes.",
  waiting: "Select Protect this profile when preparation finishes",
  afterExit: "Enabled after profile switching",
  updateReadyFirst: "The protection update is ready",
  updateReadyBody: "The updated protection is ready. Select Protect this profile to apply it.",
  updateBody: "When preparation finishes, select Protect this profile to apply the protection update.",
  noticeTitle: "Protection is ready to enable",
  noticeBody: "Finish current tasks, then select Protect this profile.",
  retry: "Retry preparation",
  migrationNotice: ""
});
var styles = `
.finshield-page{--fs-line:#e5e7eb;--fs-paper:#fff;--fs-subtle:#f7f7f8;--fs-ink:#202020;--fs-muted:#646970;--fs-brand:#005fb8;--fs-green:#107c41;--fs-blue-bg:#edf5fc;--fs-warning:#925400;--fs-shadow:#20202014;font:14px/1.6 "Microsoft YaHei UI",sans-serif;color:var(--fs-ink)}
[data-finshield-theme="dark"] .finshield-page{--fs-line:#343b45;--fs-paper:#171a1f;--fs-subtle:#12151a;--fs-ink:#edf1f4;--fs-muted:#b2b9c3;--fs-brand:#8dc8ff;--fs-green:#91d8b8;--fs-blue-bg:#202f3c;--fs-warning:#e5bc80;--fs-shadow:#00000042}
.finshield-page{margin:0;padding:0;container-type:inline-size}
.finshield-page,.finshield-page *{box-sizing:border-box}
.finshield-page *{font-family:inherit;font-size:inherit}
.finshield-page h2,.finshield-page h3,.finshield-page p{margin:0}
.finshield-page button,.finshield-page summary{font:inherit}
.finshield-page button,.finshield-page a,.finshield-page summary{touch-action:manipulation}
.finshield-page button:focus-visible,.finshield-page a:focus-visible,.finshield-page summary:focus-visible{outline:2px solid var(--fs-brand);outline-offset:3px}
.finshield-page .fs-panel{padding:0}
.finshield-page .fs-hero{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));min-height:112px;gap:24px;align-items:center;padding:16px 0 8px}
.finshield-page .fs-package-update{position:absolute;right:0;top:16px}
.finshield-page .fs-hero[data-package-update] .fs-protected-status{margin-top:52px}
.finshield-page .fs-protected-copy h2{margin-top:0}
.finshield-page[data-phase=protected] .fs-protected-copy .fs-actions{margin-top:14px}
.finshield-page .fs-protected-status{display:flex;align-items:center;justify-content:center;gap:20px;min-height:84px;padding:14px 48px 14px 16px;border-radius:8px;background:var(--fs-blue-bg)}
.finshield-page .fs-state-label{min-width:0;overflow-wrap:anywhere}
.finshield-page .fs-versions{display:flex;flex-wrap:wrap;gap:12px 32px;margin:14px 0 0;padding-top:14px;border-top:1px solid var(--fs-line)}
.finshield-page .fs-versions dt{color:var(--fs-muted)}
.finshield-page .fs-versions dd{margin:0;overflow-wrap:anywhere}
.finshield-page .fs-preparing-session{color:var(--fs-muted);margin-top:4px}
.finshield-page .fs-preparing-resume,.finshield-page .fs-exit-reminder,.finshield-page .fs-failure-reason{border-top:1px solid var(--fs-line);padding-top:14px;margin-top:14px}
.finshield-page .fs-failure-reason h3{font-size:14px;font-weight:500}
.finshield-page .fs-feedback-link{display:inline-block;margin-top:12px}
.finshield-page .fs-visible-progress{margin-top:16px;color:var(--fs-brand)}
.finshield-page .fs-enabling-progress{margin-top:16px;color:var(--fs-muted)}
.finshield-page[data-phase=exiting] .fs-progress-spinner{width:16px;height:16px;border-width:2px}
.finshield-page .fs-permission-prompt{color:var(--fs-muted);margin-top:14px}
.finshield-page .fs-permission-help p{color:var(--fs-muted);margin-top:8px}
.finshield-page .fs-hero>div{min-width:0}
.finshield-page h2{font:500 18px/1.6 "Microsoft YaHei UI",sans-serif;margin-top:8px;overflow-wrap:anywhere}
.finshield-page .fs-status{display:flex;align-items:center;gap:7px;color:var(--fs-brand)}
.finshield-page .fs-dot{width:6px;height:6px;background:currentColor;border-radius:50%;flex:none}
.finshield-page[data-phase=protected] .fs-status{color:var(--fs-green)}
.finshield-page[data-phase=failed] .fs-status{color:var(--fs-warning)}
.finshield-page .fs-description{color:var(--fs-muted);margin-top:8px;line-height:1.8}
.finshield-page .fs-art{position:relative;width:56px;height:56px;display:flex;align-items:center;justify-content:center;flex:none}
.finshield-page .fs-art img{width:56px;height:56px;object-fit:contain}
.finshield-page .fs-moving{position:absolute;inset:-5px;border:1px solid transparent;border-top-color:var(--fs-brand);border-radius:50%;animation:fs-orbit-turn 4s linear infinite}
.finshield-page .fs-actions{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin-top:10px}
.finshield-page button{font-size:14px;min-height:36px;border:1px solid var(--fs-line);border-radius:8px;padding:7px 13px;background:var(--fs-paper);color:var(--fs-ink)}
.finshield-page button.fs-primary{color:var(--fs-paper);background:var(--fs-brand);border-color:var(--fs-brand)}
[data-finshield-theme="dark"] .finshield-page button.fs-primary{color:#10243a}
.finshield-page button:disabled{opacity:.6}
.finshield-page .fs-areas{border-top:1px solid var(--fs-line)}
.finshield-page .fs-areas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:26px;margin-top:14px}
.finshield-page .fs-area{display:grid;align-content:start;gap:4px;min-width:0;padding:12px 0;border-bottom:1px solid var(--fs-line)}
.finshield-page .fs-area h3{font-size:18px;font-weight:500;color:var(--fs-brand)}
.finshield-page .fs-area p{color:var(--fs-muted)}
.finshield-page .fs-network{display:grid;gap:8px;margin-top:18px;padding:16px 18px;border:1px solid var(--fs-line);border-radius:8px;background:var(--fs-subtle)}
.finshield-page .fs-network h3{font-size:18px;font-weight:500;line-height:1.6}
.finshield-page .fs-network p{color:var(--fs-muted)}
.finshield-page .fs-network a{width:fit-content}
.finshield-page details{margin-top:10px}
.finshield-page summary{color:var(--fs-brand);cursor:pointer}
.finshield-page .fs-progress>summary{display:flex;align-items:center;gap:7px;list-style:none}
.finshield-page .fs-progress>summary::-webkit-details-marker{display:none}
.finshield-page .fs-progress-content{margin-top:10px;padding:16px 18px;background:var(--fs-subtle);border-radius:8px}
.finshield-page ol{list-style:none;padding:0;margin:0;display:grid;gap:10px;color:var(--fs-muted)}
.finshield-page li{display:flex;align-items:center;gap:7px}
.finshield-page .fs-step-done{color:var(--fs-green)}
.finshield-page li[aria-current=step]{color:var(--fs-ink)}
.finshield-page .fs-step-current,.finshield-page .fs-progress-spinner{display:inline-block;flex:none;width:10px;height:10px;border:1px solid var(--fs-line);border-top-color:var(--fs-brand);border-radius:50%;animation:fs-orbit-turn 1.5s linear infinite}
.finshield-page progress{display:block;width:100%;height:7px;margin:10px 0;accent-color:var(--fs-brand)}
.finshield-page .fs-footer{display:flex;align-items:center;gap:clamp(8px,2.5cqi,32px);flex-wrap:wrap;margin-top:24px;font-size:clamp(11px,2.2cqi,14px)}
.finshield-page .fs-footer a{white-space:nowrap}
.finshield-page .fs-migration-note{border-top:1px solid var(--fs-line);padding-top:12px;margin-top:16px;color:var(--fs-muted);line-height:1.7;overflow-wrap:anywhere}
.finshield-page a{color:var(--fs-brand);text-decoration:none}
.finshield-page a:hover{text-decoration:underline}
.finshield-page .fs-error{color:var(--fs-muted);white-space:pre-wrap;overflow-wrap:anywhere;margin-top:12px}
.finshield-notice{position:absolute;right:20px;bottom:20px;max-width:calc(100% - 40px);width:365px;padding:18px;border:1px solid var(--fs-line);border-radius:10px;background:var(--fs-paper);box-shadow:0 7px 22px var(--fs-shadow);pointer-events:auto}
.finshield-notice h3{font-size:18px;font-weight:500}
.finshield-notice p{margin-top:7px;color:var(--fs-muted)}
@keyframes fs-orbit-turn{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.finshield-page .fs-moving,.finshield-page .fs-step-current,.finshield-page .fs-progress-spinner{animation:none}}
@container(max-width:580px){.finshield-page .fs-hero{grid-template-columns:minmax(0,1fr);gap:16px}.finshield-page .fs-package-update{position:static;justify-self:end}.finshield-page .fs-hero[data-package-update] .fs-protected-status{margin-top:0}.finshield-page .fs-protected-status{justify-content:flex-start;padding:14px 18px;min-height:68px}.finshield-page .fs-art,.finshield-page .fs-art img{width:40px;height:40px}.finshield-page .fs-areas{column-gap:18px}}
@container(max-width:500px){.finshield-page .fs-areas{grid-template-columns:minmax(0,1fr)}.finshield-page .fs-area{padding:10px 0}}
@media(pointer:coarse){.finshield-page button,.finshield-page a,.finshield-page summary{min-height:44px}}
`;
function useProtection(store) {
  return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
function scrollPageToTop(element) {
  for (let parent = element; parent; parent = parent.parentElement) parent.scrollTop = 0;
}
function ProductPage({ t, store, work, update }) {
  const pageRef = React.useRef(null);
  const snapshot = useProtection(store), observedPhase = projectStatus2(snapshot.status);
  const phase = snapshot.requesting && observedPhase === "ready" ? "preparing_host" : observedPhase;
  const loadedPlugin = snapshot.status?.pluginVersion;
  const showUpdate = Boolean(update) && snapshot.status?.pluginUpdateAvailable === true;
  const exitAllowed = snapshot.status?.reopenRequired !== false && !snapshot.status?.authorizationPending;
  const targetPhase = snapshot.status?.phase;
  const canRetry = ["failed", "not_prepared"].includes(phase) || ["failed", "cancelled"].includes(targetPhase);
  const currentProtected = snapshot.status?.currentProtected ?? snapshot.status?.protected;
  const preparing = ["downloading", "installing", "authorizing", "waiting-authorization"].includes(phase);
  const enabling = ["preparing_host", "exiting"].includes(phase);
  const authorizing = ["authorizing", "waiting-authorization"].includes(phase);
  const updateReady = phase === "ready" && snapshot.status?.reason === "update";
  const preparingUpdate = preparing && snapshot.status?.reason === "update";
  const cancelled = targetPhase === "cancelled";
  const hero = updateReady ? "updateReady" : preparingUpdate ? "updating" : phase === "failed" && cancelled ? "cancelled" : authorizing ? "authorizing" : phase;
  const explanation = phase === "ready" ? "exit" : preparingUpdate ? "update" : cancelled ? "cancelled" : "authorization";
  const explanationBody = updateReady ? "updateReadyBody" : cancelled ? "cancelledExplanation" : explanation + "Body";
  const explanationAction = preparingUpdate && !snapshot.status?.currentProtected ? "authorizationAction" : explanation + "Action";
  const operationLabel = targetPhase === "installing" ? "installing" : targetPhase === "downloading" ? "downloading" : "nativePreparing";
  const currentStep = snapshot.status?.progress?.items?.at(-1)?.path;
  const setup = snapshot.status?.nativeSetup;
  const installing = ["installing", "downloading"].includes(targetPhase);
  const jobError = snapshot.status?.jobError;
  const reportedError = snapshot.status?.error;
  const preparationError = reportedError === jobError ? void 0 : jobError && reportedError?.endsWith("; " + jobError) ? reportedError.slice(0, -jobError.length - 2) : reportedError;
  const failure = preparationError || snapshot.status?.authorization?.error || setup?.detail || (setup && setup.code !== 0 ? t("setupFailed") + " " + setup.code : void 0);
  React.useEffect(() => {
    store.showPage(true);
    return () => store.showPage(false);
  }, [store]);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const page = pageRef.current;
      scrollPageToTop(page);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const feedback = feedbackUrl2({ status: snapshot.status, language: t("feedbackLanguage") });
  const start = () => {
    void store.protect().catch(() => {
    });
  };
  const status = h("div", { className: "fs-status", role: "status" }, h("span", { className: enabling ? "fs-progress-spinner" : "fs-dot", "aria-hidden": true }), t(phase === "authorizing" ? preparingUpdate ? "updating" : "authorizing" : hero));
  const session = phase !== "protected" && (typeof currentProtected === "boolean" || preparing || ["ready", "exiting", "preparing_host", "not_prepared"].includes(phase)) ? h("p", { className: "fs-preparing-session" }, t(typeof currentProtected === "boolean" ? currentProtected ? "currentProtected" : "notProtected" : "loading")) : null;
  const versions = snapshot.status ? h(
    "dl",
    { className: "fs-versions" },
    h("div", null, h("dt", null, t("currentVersion")), h("dd", null, snapshot.status.currentRelease || t("unknownVersion"))),
    snapshot.status.requestedRelease ? h("div", null, h("dt", null, t("targetVersion")), h("dd", null, snapshot.status.requestedRelease)) : null
  ) : null;
  const art = h("a", { className: "fs-art", href: PRODUCT_URL, target: "_blank", rel: "noopener noreferrer", "aria-label": t("productLink") }, preparing ? h("span", { className: "fs-moving", "aria-hidden": true }) : null, h("img", { src: BRAND_LOGO, alt: "" }));
  const progressLabel = h("span", { role: "status" }, t(operationLabel), typeof snapshot.status?.progress?.overall_percent === "number" ? " " + snapshot.status.progress.overall_percent + "%" : null);
  return h("section", { ref: pageRef, className: "finshield-page", "data-phase": phase, "aria-label": t("title"), "aria-busy": preparing || enabling }, h("style", null, styles), h(
    "div",
    { className: "fs-panel" },
    h(
      "div",
      { className: "fs-hero", "data-package-update": showUpdate ? true : void 0 },
      showUpdate ? h("button", { type: "button", className: "fs-package-update", onClick: update, title: t("pluginUpdateHint") }, t("pluginUpdate")) : null,
      h(
        "div",
        { className: "fs-protected-copy" },
        h("h2", null, t(hero + "First"), t(hero + "Second") ? h(React.Fragment, null, h("br"), t(hero + "Second")) : null),
        t(hero + "Body") ? h("p", { className: "fs-description" }, t(hero + "Body")) : null,
        h(
          "div",
          { className: "fs-actions" },
          phase === "ready" && exitAllowed ? h(React.Fragment, null, h("button", { className: "fs-primary", disabled: snapshot.requesting, onClick: start }, t(snapshot.requesting ? "exiting" : "exit")), h("button", { onClick: () => {
            store.dismiss();
            work();
          } }, t("laterExit"))) : null,
          preparing || ["preparing_host", "protected", "failed", "not_prepared"].includes(phase) ? h("button", { onClick: work }, t(phase === "protected" ? "startWork" : "work")) : null,
          canRetry ? h("button", { disabled: snapshot.requesting, onClick: () => void store.retry() }, t("retry")) : null,
          phase === "failed" || failure || snapshot.requestError ? h("button", { onClick: () => void store.refresh() }, t("refresh")) : null
        )
      ),
      h("div", { className: "fs-protected-status" }, art, h("div", { className: "fs-state-label" }, status, session))
    ),
    enabling ? h("p", { className: "fs-enabling-progress", role: "status", "aria-live": "polite" }, t(phase === "preparing_host" ? "preparing_hostBody" : "enablingProgress")) : null,
    versions,
    loadedPlugin ? h("p", { className: "fs-description" }, t("loadedPlugin") + " " + loadedPlugin) : null,
    phase === "ready" && exitAllowed ? h("p", { className: "fs-exit-reminder" }, t("exitReminder")) : null,
    preparing ? h(
      React.Fragment,
      null,
      h("p", { className: "fs-preparing-resume" }, t("resume")),
      h("div", { className: "fs-visible-progress" }, progressLabel, h("progress", { max: 100, value: typeof snapshot.status?.progress?.overall_percent === "number" ? snapshot.status.progress.overall_percent : void 0, "aria-label": t(operationLabel) })),
      currentStep ? h("p", { className: "fs-description", style: { overflowWrap: "anywhere" } }, currentStep) : null,
      h("details", { className: "fs-progress" }, h("summary", null, t("progress")), h("div", { className: "fs-progress-content" }, h(
        "ol",
        null,
        h("li", { "aria-current": installing ? "step" : void 0, className: installing ? void 0 : "fs-step-done" }, h("span", { className: installing ? "fs-step-current" : void 0, "aria-hidden": true }, installing ? null : "\u2713"), t(installing ? operationLabel : "installed")),
        h("li", { "aria-current": installing ? void 0 : "step" }, h("span", { className: installing ? void 0 : "fs-step-current", "aria-hidden": true }, installing ? "\u25CB" : null), t("nativePreparing")),
        h("li", null, h("span", { "aria-hidden": true }, "\u25CB"), t("afterExit"))
      ))),
      authorizing ? h("p", { className: "fs-permission-prompt" }, t(explanationAction)) : null
    ) : null,
    authorizing || phase === "ready" ? h("details", { className: "fs-permission-help" }, h("summary", null, t(explanation + "Title")), h("p", null, t(explanationBody))) : null,
    updateReady && snapshot.status?.authorizationPending ? h("p", { className: "fs-description" }, t("authorizationPending")) : null,
    phase === "failed" || ["failed", "cancelled", "reboot-required"].includes(targetPhase) ? h("section", { className: "fs-failure-reason" }, h("h3", null, t(snapshot.status?.reason === "update" ? "updateFailure" : "failureReason")), h("p", { className: "fs-error", role: "alert" }, failure || (cancelled ? t("cancelledExplanation") : t("failedBody")))) : failure ? h("p", { className: "fs-error", role: "alert" }, failure) : null,
    snapshot.requestError ? h("p", { className: "fs-error", role: "alert" }, snapshot.requestError) : null,
    jobError ? h("div", { className: "fs-error", role: "alert" }, h("p", null, t("jobFailure")), h("p", null, t("jobFailureBody")), h("details", null, h("summary", null, t("technicalDetails")), h("p", null, jobError))) : null,
    phase === "protected" ? h("div", { className: "fs-areas" }, ...["privacy", "interaction", "system", "data"].map((area) => h("section", { className: "fs-area", key: area }, h("h3", null, t(area)), h("p", null, t(area + "Body"))))) : null,
    h(
      "section",
      { className: "fs-network", "aria-label": t("networkTitle") },
      h("h3", null, t("networkTitle")),
      h("p", null, t("networkBody")),
      h("p", null, t("networkAvailability")),
      h("a", { href: "https://github.com/finogeeks/finsafe/releases", target: "_blank", rel: "noopener noreferrer" }, t("networkDownload"))
    ),
    h(
      "section",
      { className: "fs-migration-note" },
      h("h3", null, t("startupNoticeTitle")),
      h("p", null, t("startupNotice")),
      h("p", null, t("directStartNotice")),
      h("a", { href: DOWNLOAD_URL, target: "_blank", rel: "noopener noreferrer" }, t("downloadFinSAFE"))
    ),
    h(
      "footer",
      { className: "fs-footer" },
      h("a", { href: t("arenaUrl"), target: "_blank", rel: "noopener noreferrer" }, t("arena") + " \u2197"),
      h("a", { href: t("aboutUrl"), target: "_blank", rel: "noopener noreferrer" }, t("about") + " \u2197"),
      h("a", { href: feedback, target: "_blank", rel: "noopener noreferrer" }, t("feedback"))
    ),
    t("migrationNotice") ? h("p", { className: "fs-migration-note" }, t("migrationNotice")) : null
  ));
}
var messages = { en, zh };

// integrations/hermes/windows/desktop/protection.js
function protectProfile(_host, send, release) {
  return send("start_protection", release);
}

// integrations/hermes/windows/desktop/transport.js
var MAX = 16384;
var PREFIX = "FS1-OUT:";
var CLOSED = "FS1-CLOSED";
var quote = (value) => "'" + value.replaceAll("'", "''") + "'";
function startupCommand(root) {
  const runtime = root.replace(/[\\/]$/, "") + "\\finshield-hermes\\runtime";
  const bootstrap = quote(runtime + "\\bridge\\desktop-bootstrap.mjs");
  return "$ErrorActionPreference='Stop'; try { $p=Get-CimInstance Win32_Process -Filter ('ProcessId='+$PID); $m=Get-CimInstance Win32_Process -Filter ('ProcessId='+$p.ParentProcessId); $env:ELECTRON_RUN_AS_NODE='1'; $r=(& $m.ExecutablePath " + bootstrap + " | ConvertFrom-Json); Remove-Item Env:ELECTRON_RUN_AS_NODE; if($r.error){throw $r.error}; if(!$r.node){throw 'Hermes Node runtime unavailable'}; & $r.node $r.bridge } catch { $e=@{ok=$false;error=$_.Exception.Message}|ConvertTo-Json -Compress; Write-Output ('FS1-'+'OUT:'+([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($e))).TrimEnd('=').Replace('+','-').Replace('/','_')) } finally { Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue; Write-Output ('FS1-'+'CLOSED') }\r";
}
function encodeFrame(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  if (bytes.length > MAX) throw Error("Hermes management request exceeds 16 KiB");
  return "#FS1:" + btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "") + "\r";
}
function decodeFrame(text) {
  if (text.length > Math.ceil(MAX * 4 / 3)) throw Error("Hermes management response exceeds 16 KiB");
  const bytes = Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));
  if (bytes.length > MAX) throw Error("Hermes management response exceeds 16 KiB");
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}
function createDesktopTransport(desktop) {
  let session, buffer = "", pending, failure, disposed = false, disposal, tail = Promise.resolve();
  const subscriptions = [];
  let resolveReady, rejectReady;
  const ready = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  ready.catch(() => {
  });
  const release = () => disposal ??= (async () => {
    disposed = true;
    for (const stop of subscriptions) stop();
    if (session) await desktop.terminal.dispose(session.id);
  })();
  const fail = (error) => {
    failure ??= error instanceof Error ? error : Error(String(error));
    rejectReady(failure);
    pending?.reject(failure);
    pending = void 0;
    void release().catch(() => {
    });
  };
  function receive(data) {
    try {
      buffer += data;
      for (; ; ) {
        const start = buffer.indexOf(PREFIX), closed = buffer.indexOf(CLOSED);
        if (closed >= 0 && (start < 0 || closed < start)) {
          fail(Error("Hermes Desktop bridge exited"));
          return;
        }
        if (start < 0) {
          buffer = buffer.slice(-(PREFIX.length + CLOSED.length));
          return;
        }
        buffer = buffer.slice(start);
        const end = buffer.search(/[\r\n]/);
        if (end < 0) {
          if (buffer.length > PREFIX.length + Math.ceil(MAX * 4 / 3)) throw Error("Hermes management response exceeds 16 KiB");
          return;
        }
        const encoded = buffer.slice(PREFIX.length, end);
        buffer = buffer.slice(end + 1);
        if (!/^[A-Za-z0-9_-]+$/.test(encoded)) throw Error("Invalid Hermes management frame");
        const value = decodeFrame(encoded);
        if (value.ready === true) {
          resolveReady();
          continue;
        }
        if (!pending) throw Error(value.ok === false && typeof value.error === "string" ? value.error : "Unexpected Hermes management response");
        if (value.ok !== true && !(value.ok === false && typeof value.error === "string")) throw Error("Invalid Hermes management response");
        const current = pending;
        pending = void 0;
        if (value.ok === true) current.resolve(value.value);
        else current.reject(Error(value.error));
      }
    } catch (error) {
      fail(error);
    }
  }
  void (async () => {
    const terminal = desktop?.terminal;
    if (!desktop?.desktopPluginsRoot || !terminal || ["start", "attach", "write", "dispose", "onData", "onExit"].some((key) => typeof terminal[key] !== "function"))
      throw Error("This Hermes build does not provide the required Desktop terminal bridge");
    const root = await desktop.desktopPluginsRoot();
    if (disposed) return;
    session = await terminal.start({ connectionId: "local", cols: 32767, rows: 24 });
    if (disposed) {
      await terminal.dispose(session.id);
      return;
    }
    if (!/^(powershell|pwsh)(\.exe)?$/i.test(session.shell)) throw Error("FinShield Desktop bridge requires PowerShell 5.1 or PowerShell 7");
    subscriptions.push(terminal.onData(session.id, receive), terminal.onExit(session.id, () => fail(Error("Hermes Desktop terminal exited"))));
    await terminal.attach(session.id);
    if (disposed) return;
    if (await terminal.write(session.id, startupCommand(root)) === false) throw Error("Hermes Desktop terminal is closed");
  })().catch(fail);
  return {
    request(value) {
      const frame = encodeFrame(value);
      const result = tail.then(async () => {
        await ready;
        if (failure) throw failure;
        return new Promise((resolve, reject) => {
          pending = { resolve, reject };
          Promise.resolve(desktop.terminal.write(session.id, frame)).then((written) => {
            if (written === false) fail(Error("Hermes Desktop terminal is closed"));
          }, fail);
        });
      });
      tail = result.catch(() => {
      });
      return result;
    },
    async dispose() {
      fail(Error("Hermes Desktop bridge disposed"));
      await release();
    }
  };
}

// integrations/hermes/windows/desktop/entry.js
function statusText(status, error) {
  if (error) return error;
  if (!status) return "Checking API process token...";
  return status.app_container ? "API process is in AppContainer" : "API process is not in AppContainer";
}
function ProtectionPage({ ctx, store, preparation }) {
  const { locale } = useI18n(), { resolvedMode } = useTheme();
  const language = locale.startsWith("zh") ? "zh" : "en";
  const t = (key) => messages[language][key] ?? key;
  useEffect(() => {
    let active = true;
    void store.refresh();
    void preparation.then(() => {
      if (active) void store.refresh();
    });
    const stop = ctx.setInterval(() => {
      void store.refresh();
    }, 2e3);
    return () => {
      active = false;
      stop();
    };
  }, [store, preparation]);
  return React2.createElement(
    "div",
    { "data-finshield-theme": resolvedMode, style: { padding: 24, maxWidth: 1e3 } },
    React2.createElement(ProductPage, {
      t,
      store,
      work: () => host.navigate("/"),
      update: () => host.navigate("/capabilities?tab=plugins&plugin=finshield-hermes")
    })
  );
}
var entry_default = {
  id: "finshield-hermes",
  name: "FinShield",
  defaultEnabled: false,
  register(ctx) {
    const transport = createDesktopTransport(window.hermesDesktop);
    ctx.onDispose?.(() => {
      void transport.dispose().catch((error) => host.notifyError(error, "FinShield bridge cleanup failed"));
    });
    const selection = () => ({ profile: host.state.profile.get(), connectionId: host.state.connectionId.get() });
    const send = async (command, release) => {
      const selected = selection(), fields = { ...selected, ...release ? { release } : {} };
      const result = await transport.request({ command, ...fields });
      if (result.connectionState !== "pending") return result;
      const desktop = window.hermesDesktop;
      const connection = await desktop.getConnection();
      const route = {
        ...connection.profile ? { profile: connection.profile } : {},
        ...connection.registryScoped ? { connectionId: connection.connectionId } : {}
      };
      const apiIdentity = await desktop.api({ method: "GET", path: "/api/host/identity", ...route });
      return transport.request({
        command: "confirm",
        nextCommand: command,
        ...fields,
        client: result.client,
        endpoint: connection.baseUrl,
        apiIdentity
      });
    };
    const store = createProtectionStore(async () => {
      return send("status");
    }, (release) => protectProfile(host, send, release), () => send("later"), () => send("ensure"));
    const preparation = Promise.resolve().then(() => send("startup")).then((result) => {
      if (result.error) throw Error(result.error);
    }).catch((error) => {
      host.notifyError(error, "FinShield preparation failed");
    });
    ctx.registerSettingsPage({
      id: "protection",
      title: "FinShield",
      render: () => React2.createElement(ProtectionPage, { ctx, store, preparation })
    });
  }
};
export {
  entry_default as default,
  statusText
};
