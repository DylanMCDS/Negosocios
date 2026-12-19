import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Landing from "./index";

// The link https://negosocios.onrender.com/#landing/video was already submitted: these paths must not change.
const VIDEO = "/demo/negosocios-demo.mp4";
const CAPTIONS = "/demo/negosocios-demo.vtt";

const original = Element.prototype.scrollIntoView;

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  Element.prototype.scrollIntoView = original;
  vi.restoreAllMocks();
});

describe("Landing: video de la demo", () => {
  it("landing_muestra_video_demo", () => {
    const { container } = render(<Landing />);
    const section = screen.queryByRole("region", { name: /mira la demo/i });
    expect(section).not.toBeNull();
    expect(section?.id).toBe("video");
    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(section?.contains(video)).toBe(true);
    expect(video?.getAttribute("src")).toBe(VIDEO);
    expect(video?.hasAttribute("controls")).toBe(true);
    expect(video?.hasAttribute("playsinline")).toBe(true);
    expect(video?.getAttribute("preload")).toBe("metadata");
    expect(video?.getAttribute("poster") ?? "").toMatch(/^\/demo\/.+\.(webp|jpg)$/);
    // No autoplay with sound: the person chooses to play it.
    expect(video?.hasAttribute("autoplay")).toBe(false);
    const track = video?.querySelector("track");
    expect(track?.getAttribute("src")).toBe(CAPTIONS);
    expect(track?.getAttribute("srclang")).toBe("es");
    expect(track?.getAttribute("kind")).toBe("captions");
  });

  it("hero_enlaza_al_video", () => {
    render(<Landing />);
    const link = screen.queryByRole("link", { name: /ver el video/i });
    expect(link).not.toBeNull();
    expect(link?.getAttribute("href")).toBe("#landing/video");
  });

  it("hash_landing_video_baja_al_video", async () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll; // jsdom has no scrollIntoView
    window.history.replaceState(null, "", "/#landing/video");
    render(<Landing />);
    await vi.waitFor(() => expect(scroll).toHaveBeenCalled());
    expect((scroll.mock.contexts[0] as Element).id).toBe("video");

    // Already on the landing: following the link scrolls down again.
    scroll.mockClear();
    window.history.replaceState(null, "", "/#landing");
    window.location.hash = "landing/video";
    await vi.waitFor(() => expect(scroll).toHaveBeenCalled());
    expect((scroll.mock.contexts[0] as Element).id).toBe("video");
  });
});
