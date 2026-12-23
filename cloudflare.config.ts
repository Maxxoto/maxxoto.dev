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
        id: "2560c6f3-cc06-4bab-befd-24c0ce83a7b2",
      }),
      SESSION: bindings.kv({
        id: "f1d0dd8100fd44e1a97ad4d7f310d0d6",
      }),
      // MEDIA: bindings.r2({ name: "maxxoto-dev-media" }), // needs R2 enabled in dashboard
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
