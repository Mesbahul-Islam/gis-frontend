import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Leaf } from "lucide-react";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { ApiError, login } from "@/lib/api/client";
import { queryKeys } from "@/lib/queryKeys";
import { useLanguage } from "@/contexts/LanguageContext";

const DEFAULT_NEXT = "/home";

/** Only same-origin paths: a single leading "/", never "//", "/\" or a full URL. */
export function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/")) return DEFAULT_NEXT;
  if (next.startsWith("//") || next.startsWith("/\\")) return DEFAULT_NEXT;
  return next;
}

export default function LoginPage() {
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    if (isLoading) return;
    setError("");
    if (!username || !password) {
      setError(t("common.loginMissingFields", "Enter your username and password."));
      return;
    }
    setIsLoading(true);
    try {
      await login(username, password);
      // Nothing observes "me" on this page, so refetch inactive queries too:
      // the guard on the next page must not see a stale null.
      await queryClient.invalidateQueries({ queryKey: queryKeys.all("me"), refetchType: "all" });
      navigate(safeNextPath(searchParams.get("next")), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : t("common.loginFailed", "Login failed"));
      setIsLoading(false);
    }
  }

  return (
    <Center role="main" axis="both" padding={6} minHeight="100vh">
      <VStack gap={4} hAlign="center" width="100%" maxWidth={400}>
        <VStack gap={2} hAlign="center">
          <Icon icon={Leaf} size="lg" color="accent" />
          <Text weight="bold" size="lg">
            {t("home.overview", "Garden Information System")}
          </Text>
        </VStack>

        <Card padding={8} width="100%">
          <VStack gap={4} hAlign="stretch">
            <Heading level={2} accessibilityLevel={1} justify="center">
              {t("sidebar.login", "Login")}
            </Heading>

            {error && <Banner status="error" title={error} container="card" />}

            <TextInput
              label={t("common.username", "Username")}
              value={username}
              onChange={setUsername}
              onEnter={handleLogin}
              autoComplete="username"
              autoCapitalize="none"
              hasAutoCorrect={false}
              hasAutoFocus
              isRequired
              size="lg"
            />

            <TextInput
              label={t("common.password", "Password")}
              value={password}
              onChange={setPassword}
              onEnter={handleLogin}
              type="password"
              autoComplete="current-password"
              isRequired
              size="lg"
            />

            <Button
              label={t("sidebar.login", "Login")}
              variant="primary"
              size="lg"
              isLoading={isLoading}
              onClick={handleLogin}
            />
          </VStack>
        </Card>

        <Button
          label={t("common.switchLanguage", language === "en" ? "Suomi (FI)" : "English (EN)")}
          variant="ghost"
          size="sm"
          onClick={() => setLanguage(language === "en" ? "fi" : "en")}
        />
      </VStack>
    </Center>
  );
}
