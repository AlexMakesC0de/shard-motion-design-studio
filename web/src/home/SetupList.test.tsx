import { beforeEach, describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SetupList } from "./SetupList";
import { finishInfo, routes } from "../test-fixtures";

const settings = (key: boolean) => ({ limits: { dailyUsd: 10, perJobUsd: null, file: "" }, providers: [{ name: "kie", keyConfigured: key }, { name: "wavespeed", keyConfigured: false }] });
const tools = (ok: boolean) => ({ tools: { ffmpeg: { ok, install: ok ? null : "winget install Gyan.FFmpeg" }, render: { ok: true, install: null } } });

function setup({ key = false, ffmpeg = false, connected = false } = {}) {
  const fetchMock = vi.fn(routes({
    "/api/settings": () => settings(key),
    "/api/finish": () => finishInfo(tools(ffmpeg)),
    "/api/films/sample": () => ({ film: "sample-film", added: true }),
  }));
  vi.stubGlobal("fetch", fetchMock);
  const onConnect = vi.fn();
  render(<SetupList connected={connected} onConnect={onConnect} />);
  return { onConnect, fetchMock };
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
});

describe("SetupList", () => {
  test("lists what is missing, each with its fix, and offers the sample film", async () => {
    const { onConnect } = setup();
    expect(await screen.findByRole("link", { name: "Add key" })).toHaveAttribute("href", "#/settings");
    expect(screen.getByText("winget install Gyan.FFmpeg")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Connect" }));
    expect(onConnect).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Open the sample film" }));
    await waitFor(() => expect(window.location.hash).toBe("#/films/sample-film/scenes"));
  });

  test("shows only the missing part, and nothing once all is there", async () => {
    setup({ key: true, connected: true });
    expect(await screen.findByText("Install ffmpeg")).toBeInTheDocument();
    expect(screen.queryByText("Add your provider keys")).toBeNull();
    expect(screen.queryByText("Look around first")).toBeNull();
  });

  test("Hide keeps it away", async () => {
    setup();
    fireEvent.click(await screen.findByRole("button", { name: "Hide" }));
    expect(screen.queryByText("Finish setting up")).toBeNull();
    expect(localStorage.getItem("shard.setup.hidden")).toBe("1");
  });
});
