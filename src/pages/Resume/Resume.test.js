import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Resume from "./Resume";
import defaultResumeData from "../../utils/resumeData";

test("renders portfolio projects and custom sections with safe links", () => {
  render(
    <Resume
      resumeData={{
        ...defaultResumeData,
        portfolio: [{
          title: "Example project",
          tag: "React",
          desc: "Project description",
          image: "https://example.com/project.png",
          links: [{ link: "https://example.com/project" }, { link: "javascript:alert(1)" }],
        }],
        customSections: [{
          title: "Certifications",
          entries: [{
            title: "Cloud certificate",
            description: "Completed training",
            link: "https://example.com/certificate",
          }],
        }],
      }}
    />
  );

  expect(screen.getByText("Example project")).toBeTruthy();
  expect(screen.getByText("Project description")).toBeTruthy();
  expect(screen.getByText("View project 1").getAttribute("href"))
    .toBe("https://example.com/project");
  expect(screen.getByText("Invalid project link")).toBeTruthy();
  expect(screen.getByText("Certifications")).toBeTruthy();
  expect(screen.getByText("Cloud certificate")).toBeTruthy();
  expect(screen.getByText("View details").getAttribute("href"))
    .toBe("https://example.com/certificate");

  fireEvent.error(screen.getByAltText("Example project preview"));
  expect(screen.getByText("Image unavailable")).toBeTruthy();
});

test("does not display an empty portfolio or sections", () => {
  render(
    <Resume
      resumeData={{ ...defaultResumeData, portfolio: [], customSections: [] }}
    />
  );

  expect(screen.queryByText("Portfolio")).toBeNull();
});

test("updates education in both the website and print layouts", () => {
  const { rerender } = render(
    <Resume resumeData={{ ...defaultResumeData, education: [
      { title: "Original qualification", from: "", date: "", cgpa: "" },
    ] }} />
  );
  expect(screen.getAllByText("Original qualification")).toHaveLength(2);

  rerender(
    <Resume resumeData={{ ...defaultResumeData, education: [
      { title: "Updated qualification", from: "", date: "", cgpa: "" },
    ] }} />
  );
  expect(screen.queryByText("Original qualification")).toBeNull();
  expect(screen.getAllByText("Updated qualification")).toHaveLength(2);
});
