import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { Link, LinkProvider } from "@astryxdesign/core/Link";
import { RouterLink } from "./RouterLink";

describe("RouterLink", () => {
  it("lets Astryx links navigate client-side", async () => {
    const router = createMemoryRouter(
      [
        { path: "/", element: <Link href="/home">Go home</Link> },
        { path: "/home", element: null },
      ],
      { initialEntries: ["/"] },
    );
    render(
      <LinkProvider component={RouterLink}>
        <RouterProvider router={router} />
      </LinkProvider>,
    );
    const link = screen.getByRole("link", { name: "Go home" });
    expect(link).toHaveAttribute("href", "/home");
    await userEvent.setup().click(link);
    expect(router.state.location.pathname).toBe("/home");
  });
});
