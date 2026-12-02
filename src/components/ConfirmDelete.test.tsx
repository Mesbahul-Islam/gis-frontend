import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ConfirmDelete } from "./ConfirmDelete";

function renderDialog(open: boolean) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <LanguageProvider>
      <ConfirmDelete open={open} onConfirm={onConfirm} onCancel={onCancel} itemLabel="TEST Abies" />
    </LanguageProvider>,
  );
  return { onConfirm, onCancel };
}

describe("ConfirmDelete", () => {
  it("names the item and confirms", async () => {
    const { onConfirm, onCancel } = renderDialog(true);
    expect(screen.getByText("Delete TEST Abies?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("cancels", async () => {
    const { onConfirm, onCancel } = renderDialog(true);
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("renders nothing when closed", () => {
    renderDialog(false);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });
});
