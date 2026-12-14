import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Profile from "./Profile";
import defaultResumeData from "../../utils/resumeData";

test("prints the published resume only when it has finished loading", () => {
  const print = jest.spyOn(window, "print").mockImplementation(() => {});
  const { rerender } = render(
    <MemoryRouter initialEntries={["/"]}>
      <Profile resumeData={defaultResumeData} canPrint={false} />
    </MemoryRouter>
  );

  const button = screen.getByRole("button", { name: /save cv as pdf/i });
  expect(button.disabled).toBe(true);
  fireEvent.click(button);
  expect(print).not.toHaveBeenCalled();

  rerender(
    <MemoryRouter initialEntries={["/"]}>
      <Profile resumeData={defaultResumeData} canPrint />
    </MemoryRouter>
  );
  fireEvent.click(screen.getByRole("button", { name: /save cv as pdf/i }));
  expect(print).toHaveBeenCalledTimes(1);
  print.mockRestore();
});

test("does not offer to print the editor instead of the resume", () => {
  render(
    <MemoryRouter initialEntries={["/form"]}>
      <Profile resumeData={defaultResumeData} canPrint />
    </MemoryRouter>
  );

  expect(screen.queryByRole("button", { name: /save cv as pdf/i })).toBeNull();
});
