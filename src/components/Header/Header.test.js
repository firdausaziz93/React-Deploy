import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Header from "./Header";

const resumeData = { phone: "0123456789", socials: {} };

const renderHeader = (url, isAuthenticated = false) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Header resumeData={resumeData} isAuthenticated={isAuthenticated} />
    </MemoryRouter>
  );

test("hides the editor link from ordinary visitors", () => {
  renderHeader("/");
  expect(screen.queryByText("Form")).toBeNull();
  expect(screen.getByText("Resume")).toBeTruthy();
});

test("shows the editor link from the admin entry URL", () => {
  renderHeader("/?admin=1");
  expect(screen.getByText("Form").closest("a").getAttribute("href")).toBe("/form");
});

test("shows the editor link to signed-in users", () => {
  renderHeader("/", true);
  expect(screen.getByText("Form")).toBeTruthy();
});
