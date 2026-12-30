import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { useQueuedSearchParams } from "@/hooks/useQueuedSearchParams";

afterEach(cleanup);

function Harness() {
  const [params, update] = useQueuedSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  return <>
    <output data-testid="url">{location.pathname}{location.search}{location.hash}</output>
    <output data-testid="query">{params.get("q")}</output>
    <button onClick={() => update(next => next.set("q", "trade"))}>Query</button>
    <button onClick={() => update(next => next.set("category", "policy"))}>Category</button>
    <button onClick={() => update(next => { next.delete("q"); next.delete("category"); })}>Clear</button>
    <button onClick={() => navigate(-1)}>Back</button>
    <button onClick={() => navigate(1)}>Forward</button>
  </>;
}

describe("queued search navigation", () => {
  it("composes two edits in one render and preserves unrelated parameters and fragment", () => {
    render(<MemoryRouter initialEntries={["/iyern/forum?campaign=source#forum"]}><Harness /></MemoryRouter>);
    act(() => {
      screen.getByText("Query").click();
      screen.getByText("Category").click();
    });
    expect(screen.getByTestId("url")).toHaveTextContent("/iyern/forum?campaign=source&q=trade&category=policy#forum");
  });

  it("clears only the owned filters and composes a subsequent edit", () => {
    render(<MemoryRouter initialEntries={["/iyern/forum?campaign=source&q=old&category=behavioral#forum"]}><Harness /></MemoryRouter>);
    act(() => {
      screen.getByText("Clear").click();
      screen.getByText("Category").click();
    });
    expect(screen.getByTestId("url")).toHaveTextContent("/iyern/forum?campaign=source&category=policy#forum");
    expect(screen.getByTestId("query")).toBeEmptyDOMElement();
  });

  it("rebases after back and forward instead of restoring stale pending edits", () => {
    render(<MemoryRouter initialEntries={["/iyern/forum?campaign=first&q=history#journal", "/iyern/forum?campaign=second"]} initialIndex={1}><Harness /></MemoryRouter>);
    fireEvent.click(screen.getByText("Query"));
    fireEvent.click(screen.getByText("Back"));
    expect(screen.getByTestId("query")).toHaveTextContent("history");
    fireEvent.click(screen.getByText("Category"));
    expect(screen.getByTestId("url")).toHaveTextContent("/iyern/forum?campaign=first&q=history&category=policy#journal");
    fireEvent.click(screen.getByText("Forward"));
    expect(screen.getByTestId("url")).toHaveTextContent("/iyern/forum?campaign=second&q=trade");
    fireEvent.click(screen.getByText("Category"));
    expect(screen.getByTestId("url")).toHaveTextContent("/iyern/forum?campaign=second&q=trade&category=policy");
  });
});
