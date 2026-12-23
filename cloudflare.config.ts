import { bindings, defineConfig, exports, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "maxxoto-dev",
    compatibilityDate: "2026-02-24",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/worker.ts",
    // Site imports and exports need Workers Paid (Free's 10 ms CPU limit is unsuitable for media hashing).
    triggers: [
      triggers.scheduled({
        schedule: "* * * * *",
      }),
    ],
    env: {
      DB: bindings.d1({
        name: "maxxoto-dev-db",
      }),
      MEDIA: bindings.r2({
        name: "maxxoto-dev-media",
      }),
      EMDASH_ROOMS: bindings.durableObject({
        worker: "maxxoto-dev",
        exportName: "EmDashRoom",
      }),
      // Sandboxed plugins require Worker Loader (Workers paid plans only):
      // LOADER: bindings.workerLoader(),
    },
    exports: {
      EmDashRoom: exports.durableObject({
        storage: "sqlite",
      }),
    },
  },
});
