import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { PlaceholderPage } from "./PlaceholderPage";

// Placeholders follow the heading convention: one h1 with the page's title.
// Area pages are not tested here; router.test checks them by component name only.
describe("PlaceholderPage", () => {
  it("renders its title as the only h1, plus the not-migrated note", () => {
    localStorage.clear();
    render(
      <LanguageProvider>
        <PlaceholderPage title="Suppliers" />
      </LanguageProvider>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Suppliers" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText("Not migrated yet")).toBeInTheDocument();
  });
});
