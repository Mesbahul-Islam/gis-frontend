import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import stylex from "@stylexjs/unplugin";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

const srcDir = fileURLToPath(new URL("./src", import.meta.url));

const DEFAULT_GARDEN_API_URL = "http://127.0.0.1:8000/api";

/**
 * StyleX compiler for our own source only.
 *
 * Astryx ships prebuilt CSS (astryx.css), so the compiler must never touch
 * node_modules/@astryxdesign. The stock plugin auto-discovers every installed
 * package that depends on @stylexjs/stylex, excludes it from dependency
 * optimisation and transforms it. We drop that `config` hook and only let the
 * transform run on files inside src/.
 */
function stylexForSrc(): Plugin {
  const plugin = stylex.vite() as Plugin & {
    transform: (this: unknown, code: string, id: string, ...rest: unknown[]) => unknown;
  };
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { config: _discoveredPackages, transform, ...rest } = plugin;
  return {
    ...rest,
    transform(code, id, ...args) {
      const file = id.split("?")[0];
      if (!file.startsWith(srcDir + "/") || file.includes("/node_modules/")) {
        return null;
      }
      return transform.call(this, code, id, ...args) as ReturnType<
        Extract<Plugin["transform"], (...a: never[]) => unknown>
      >;
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiUrl = new URL(env.VITE_GARDEN_API_URL || DEFAULT_GARDEN_API_URL);
  const apiPath = apiUrl.pathname.replace(/\/$/, "");

  return {
    plugins: [react(), tailwindcss(), stylexForSrc()],
    resolve: {
      alias: {
        "@": srcDir,
      },
    },
    server: {
      proxy: {
        "/api/proxy": {
          target: apiUrl.origin,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/proxy/, apiPath),
          // The backend redirects a missing trailing slash (307) to its own
          // absolute URL, which the browser would then call directly and block
          // (CORS). Point such redirects back through this proxy.
          configure: (proxy) => {
            const backendApi = `${apiUrl.origin}${apiPath}`;
            proxy.on("proxyRes", (proxyRes) => {
              const location = proxyRes.headers.location;
              if (location?.startsWith(`${backendApi}/`) || location === backendApi) {
                proxyRes.headers.location = `/api/proxy${location.slice(backendApi.length)}`;
              }
            });
          },
        },
      },
    },
  };
});
