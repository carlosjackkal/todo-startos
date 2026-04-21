import { i18n } from "./i18n";
import { sdk } from "./sdk";
import { storeJson } from "./fileModels/store.json";
import {
  apiPort,
  postgresDb,
  postgresPort,
  postgresUser,
  uiPort,
} from "./utils";

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n("Starting My App!"));

  // Read the Postgres password generated during init
  const postgresPassword = await storeJson
    .read((s) => s.postgresPassword)
    .const(effects);

  const databaseUrl = `postgresql://${postgresUser}:${postgresPassword ?? ""}@127.0.0.1:${postgresPort}/${postgresDb}`;

  /**
   * ======================== Subcontainers ========================
   */

  const postgresSub = await sdk.SubContainer.of(
    effects,
    { imageId: "postgres" },
    sdk.Mounts.of().mountVolume({
      volumeId: "db",
      subpath: null,
      mountpoint: "/var/lib/postgresql",
      readonly: false,
    }),
    "postgres-sub",
  );

  const apiSub = await sdk.SubContainer.of(
    effects,
    { imageId: "api" },
    sdk.Mounts.of().mountVolume({
      volumeId: "main",
      subpath: null,
      mountpoint: "/data",
      readonly: false,
    }),
    "api-sub",
  );

  const frontendSub = await sdk.SubContainer.of(
    effects,
    { imageId: "frontend" },
    sdk.Mounts.of(),
    "frontend-sub",
  );

  /**
   * ======================== Daemons ========================
   */

  return sdk.Daemons.of(effects)
    .addDaemon("postgres", {
      subcontainer: postgresSub,
      exec: {
        command: sdk.useEntrypoint(["-c", "listen_addresses=127.0.0.1"]),
        env: {
          POSTGRES_USER: postgresUser,
          POSTGRES_PASSWORD: postgresPassword ?? "",
          POSTGRES_DB: postgresDb,
        },
      },
      ready: {
        display: i18n("Database"),
        fn: async () => {
          const { exitCode } = await postgresSub.exec([
            "pg_isready",
            "-U",
            postgresUser,
            "-d",
            postgresDb,
            "-h",
            "127.0.0.1",
          ]);
          if (exitCode !== 0) {
            return {
              result: "loading",
              message: i18n("Waiting for PostgreSQL to be ready"),
            };
          }
          return {
            result: "success",
            message: i18n("PostgreSQL is ready"),
          };
        },
      },
      requires: [],
    })
    .addDaemon("api", {
      subcontainer: apiSub,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          DATABASE_URL: databaseUrl,
          PORT: String(apiPort),
          NODE_ENV: "production",
        },
      },
      ready: {
        display: i18n("API Server"),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, apiPort, {
            successMessage: i18n("The API server is ready"),
            errorMessage: i18n("The API server is not ready"),
          }),
      },
      requires: ["postgres"],
    })
    .addDaemon("frontend", {
      subcontainer: frontendSub,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          API_HOST: `127.0.0.1:${apiPort}`,
        },
      },
      ready: {
        display: i18n("Web Interface"),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n("The web interface is ready"),
            errorMessage: i18n("The web interface is not ready"),
          }),
      },
      requires: ["api"],
    });
});
