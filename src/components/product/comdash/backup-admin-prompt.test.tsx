import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { BackupAdminPrompt } from "@/components/product/comdash/backup-admin-prompt";
import { act, backupAdmin } from "@/services/comlinked";

describe("the backup admin prompt on ComDash", () => {
  beforeEach(() => {
    act.demoNew();
    act.claimNext();
    act.claimConfirm("yes");
    act.claimFinish();
  });

  it("does not show on the claim day", () => {
    render(<BackupAdminPrompt />);
    expect(screen.queryByRole("heading", { name: "Name a backup admin" })).toBeNull();
  });

  it("shows the field's error for an email that isn't an email and adds no one", async () => {
    act.morning("1");
    render(<BackupAdminPrompt />);
    await userEvent.type(screen.getByLabelText("Name"), "Maria Santos");
    await userEvent.type(screen.getByLabelText("Job title"), "Finance manager");
    await userEvent.type(screen.getByLabelText("Work email"), "maria");
    await userEvent.click(screen.getByRole("button", { name: "Save backup admin" }));
    expect(await screen.findByText("Enter a valid work email")).toBeInTheDocument();
    expect(backupAdmin()).toBeNull();
  });

  it("adds the backup admin on save, and then shows no more", async () => {
    act.morning("1");
    render(<BackupAdminPrompt />);
    await userEvent.type(screen.getByLabelText("Name"), "Maria Santos");
    await userEvent.type(screen.getByLabelText("Job title"), "Finance manager");
    await userEvent.type(screen.getByLabelText("Work email"), "maria@kalayaanfoods.example");
    await userEvent.click(screen.getByRole("button", { name: "Save backup admin" }));
    expect(backupAdmin()?.name).toBe("Maria Santos");
    expect(screen.queryByRole("heading", { name: "Name a backup admin" })).toBeNull();
  });
});
