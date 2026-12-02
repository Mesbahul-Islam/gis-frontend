import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { RouterProvider } from "react-router";
import "./globals.css";
import { themes, defaultThemeSlug } from "./astryx-themes";
import { QueryClientProvider } from "@tanstack/react-query";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { queryClient } from "@/app/queryClient";
import { router } from "@/app/router";
import { RouterLink } from "@/app/RouterLink";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Theme theme={themes[defaultThemeSlug]}>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <LinkProvider component={RouterLink}>
            <RouterProvider router={router} />
          </LinkProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </Theme>
  </StrictMode>,
);
