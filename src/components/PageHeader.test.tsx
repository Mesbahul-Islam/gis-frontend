import { render, screen } from "@testing-library/react";
import { Button } from "@astryxdesign/core/Button";
import { PageHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("renders the title as an h1 by default, with its actions", () => {
    render(<PageHeader title="Suppliers" actions={<Button label="Add" onClick={() => {}} />} />);
    expect(screen.getByRole("heading", { level: 1, name: "Suppliers" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("level 2 makes the title an h2", () => {
    render(<PageHeader title="Abies alba" level={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Abies alba" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });
});
