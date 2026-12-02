import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ApiError } from "@/lib/api/client";
import { ErrorState } from "./ErrorState";

function renderError(error: unknown) {
  render(
    <LanguageProvider>
      <ErrorState error={error} />
    </LanguageProvider>,
  );
}

beforeEach(() => localStorage.clear());

describe("ErrorState", () => {
  it("shows ApiError detail", () => {
    renderError(new ApiError(422, "Name required"));
    expect(screen.getByText("Name required")).toBeInTheDocument();
  });

  it("shows generic message for other errors", () => {
    renderError(new TypeError("Failed to fetch"));
    expect(screen.getByText("Something went wrong. Please try again.")).toBeInTheDocument();
    expect(screen.queryByText("Failed to fetch")).not.toBeInTheDocument();
  });

  it("shows the generic message in Finnish", () => {
    localStorage.setItem("app-lang", "fi");
    renderError("boom");
    expect(screen.getByText("Jokin meni vikaan. Yritä uudelleen.")).toBeInTheDocument();
  });
});
