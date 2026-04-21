import { i18n } from "./i18n";
import { sdk } from "./sdk";
import { uiPort, apiPort } from "./utils";

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const receipts = [];

  // Web UI — served by nginx on port 80
  const uiMulti = sdk.MultiHost.of(effects, "ui-multi");
  const uiOrigin = await uiMulti.bindPort(uiPort, {
    protocol: "http",
  });
  const ui = sdk.createInterface(effects, {
    name: i18n("Web UI"),
    id: "ui",
    description: i18n("The main web interface"),
    type: "ui",
    masked: false,
    schemeOverride: null,
    username: null,
    path: "",
    query: {},
  });
  receipts.push(await uiOrigin.export([ui]));

  // REST API — TypeScript/Express on port 3001 (exposed for programmatic access)
  const apiMulti = sdk.MultiHost.of(effects, "api-multi");
  const apiOrigin = await apiMulti.bindPort(apiPort, {
    protocol: "http",
  });
  const api = sdk.createInterface(effects, {
    name: i18n("REST API"),
    id: "api",
    description: i18n("The TypeScript REST API"),
    type: "api",
    masked: false,
    schemeOverride: null,
    username: null,
    path: "",
    query: {},
  });
  receipts.push(await apiOrigin.export([api]));

  return receipts;
});
