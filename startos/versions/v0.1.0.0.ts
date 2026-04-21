import { VersionInfo } from "@start9labs/start-sdk";

export const v_0_1_0_0 = VersionInfo.of({
  version: "0.1.0:0",
  releaseNotes: {
    en_US: "Initial release",
    es_ES: "Lanzamiento inicial",
    de_DE: "Erstveröffentlichung",
    pl_PL: "Pierwsze wydanie",
    fr_FR: "Version initiale",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: async ({ effects }) => {},
  },
});
