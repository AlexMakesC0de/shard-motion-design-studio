import { expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CompareTakes } from "./CompareTakes";

const takes = ["Draft 3", "Draft 2", "Draft 1"].map((name, i) => ({ id: `j-${3 - i}`, name, media: `/media/runs/zed/${i}.mp4`, note: "480p" }));

test("shows two takes, changes a side, stars one and closes on Escape", () => {
  const onStar = vi.fn();
  const onClose = vi.fn();
  render(<CompareTakes takes={takes} first="j-2" starred="j-2" onStar={onStar} onClose={onClose} />);
  expect(screen.getByLabelText("Left: Draft 2")).toBeInTheDocument();
  expect(screen.getByLabelText("Right: Draft 3")).toBeInTheDocument();
  expect(screen.getByText("Starred")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Right take"), { target: { value: "j-1" } });
  expect(screen.getByLabelText("Right: Draft 1")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Star draft 1" }));
  expect(onStar).toHaveBeenCalledWith("j-1");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(onClose).toHaveBeenCalledTimes(1);
});
