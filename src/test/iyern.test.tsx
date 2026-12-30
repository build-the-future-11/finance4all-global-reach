import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import IYERN from "@/pages/IYERN";
import ApplicationCTA from "@/components/iyern/ApplicationCTA";
import PublicationPreview from "@/components/iyern/PublicationPreview";
import { filterPublications, isPublicPublication, publications, type ResearchPublication } from "@/content/iyern";

beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(cleanup);
const fixture: ResearchPublication = {
  slug: "test-only", title: "A test paper", authors: ["Test Author"], abstract: "Test abstract", keywords: ["inflation"], category: "policy", publishedAt: "2026-10-14", version: "1", kind: "preprint", status: "Preprint — not peer reviewed",
  release: { authorConsent: true, rightsCleared: true, confidentialityCleared: true, moderationApproved: true, publicationAuthorized: true, reviewCompleted: false },
};
function LocationProbe() { const location = useLocation(); return <output data-testid="location">{location.search}{location.hash}</output>; }
function portal(path = "/iyern") { return render(<MemoryRouter initialEntries={[path]}><LocationProbe /><Routes><Route path="/iyern/*" element={<IYERN />} /><Route path="/iyern/articles/:slug" element={<IYERN />} /></Routes></MemoryRouter>); }
describe("IYERN public portal", () => {
  it("keeps the archive empty while routing journal and preprint applications separately", () => {
    expect(publications).toEqual([]); portal();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Researching the Economy of Tomorrow");
    expect(screen.getByRole("link", { name: /Explore roles & express interest/ })).toHaveAttribute("href", "https://finance-meta-landing.vercel.app/join?role=Research%20Fellow&utm_source=member_portal&utm_medium=website");
    expect(screen.getByText(/Challenge registration is not open/)).toBeVisible();
    expect(screen.getByText("Preprints are not peer-reviewed journal publications.")).toBeVisible();
    expect(screen.getByRole("link", { name: /Submit to IYERJ/ })).toHaveAttribute("href", "https://tally.so/r/b5BBko?utm_source=member_portal&utm_medium=website&fm_route=journal&fm_version=conversion-v1");
    expect(screen.getByRole("link", { name: /Submit a preprint/ })).toHaveAttribute("href", "https://tally.so/r/RGXXLJ?utm_source=member_portal&utm_medium=website&fm_route=forum&fm_version=conversion-v1");
    expect(screen.getByRole("heading", { name: /FinanceMeta Labs/ })).toBeVisible();
    expect(screen.getByText("Publication date: not confirmed.")).toBeVisible();
    expect(screen.queryByText("December 1, 2026")).not.toBeInTheDocument();
    expect(screen.queryByText(/Mentorship is offered for every submitted paper/)).not.toBeInTheDocument();
  });
  it("restores URL filters, updates them and clears the empty result", () => {
    portal("/iyern/forum?category=policy&q=inflation");
    expect(screen.getByLabelText("Research category")).toHaveValue("policy");
    expect(screen.getByRole("searchbox")).toHaveValue("inflation");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "trade" } });
    expect(screen.getByRole("searchbox")).toHaveValue("trade");
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByLabelText("Research category")).toHaveValue("all");
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });
  it("keeps rapid search/category edits and preserves campaign context when cleared", () => {
    portal("/iyern/forum?campaign=source#forum");
    act(() => {
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "trade" } });
      fireEvent.change(screen.getByLabelText("Research category"), { target: { value: "policy" } });
    });
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source&q=trade&category=policy#forum");
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source#forum");
  });
  it("keeps literal all as a search term independently of the category sentinel", () => {
    portal("/iyern/forum?campaign=source&tag=alpha&tag=beta#forum");
    const search = screen.getByRole("searchbox");
    const category = screen.getByLabelText("Research category");
    fireEvent.change(search, { target: { value: "all" } });
    expect(search).toHaveValue("all");
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source&tag=alpha&tag=beta&q=all#forum");
    fireEvent.change(category, { target: { value: "policy" } });
    expect(search).toHaveValue("all");
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source&tag=alpha&tag=beta&q=all&category=policy#forum");
    fireEvent.change(category, { target: { value: "all" } });
    expect(search).toHaveValue("all");
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source&tag=alpha&tag=beta&q=all#forum");
    fireEvent.change(search, { target: { value: "" } });
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source&tag=alpha&tag=beta#forum");
  });
  it("composes rapid literal-all and category edits without dropping the term", () => {
    portal("/iyern/forum?campaign=source#forum");
    act(() => {
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: "all" } });
      fireEvent.change(screen.getByLabelText("Research category"), { target: { value: "policy" } });
    });
    expect(screen.getByRole("searchbox")).toHaveValue("all");
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source&q=all&category=policy#forum");
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByLabelText("Research category")).toHaveValue("all");
    expect(screen.getByTestId("location")).toHaveTextContent("?campaign=source#forum");
  });
  it("rejects every missing publication permission and unreviewed journal articles", () => {
    for (const flag of ["authorConsent", "rightsCleared", "confidentialityCleared", "moderationApproved", "publicationAuthorized"] as const) expect(isPublicPublication({ ...fixture, release: { ...fixture.release, [flag]: false } })).toBe(false);
    expect(isPublicPublication({ ...fixture, kind: "journal", status: "Reviewed journal article" })).toBe(false);
    expect(isPublicPublication({ ...fixture, status: "Reviewed journal article" })).toBe(false);
    expect(filterPublications([fixture], "policy", "TEST AUTHOR")).toHaveLength(1);
    expect(filterPublications([fixture], "all", "inflation")).toHaveLength(1);
    expect(filterPublications([fixture], "behavioral", "")).toEqual([]);
  });
  it("renders authorized previews without unsafe resource links", () => {
    render(<MemoryRouter><PublicationPreview paper={{ ...fixture, manuscriptUrl: "javascript:alert(1)", codeUrl: "https://example.org/code" }} /></MemoryRouter>);
    expect(screen.queryByText(/Download manuscript/)).not.toBeInTheDocument();
    expect(screen.getByText(/Supporting code/)).toHaveAttribute("href", "https://example.org/code");
  });
  it("does not expose unavailable articles", () => { portal("/iyern/articles/missing"); expect(screen.getByRole("heading", { name: "Article unavailable" })).toBeVisible(); });
  it("requires a safe approved application URL", () => { render(<ApplicationCTA label="Apply" pending="Pending" approvedUrl="javascript:alert(1)" />); expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled(); });
});
