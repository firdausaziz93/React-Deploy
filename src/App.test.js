import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { readResume, writeResume } from "./utils/resumeApi";
import { supabase } from "./utils/supabase";

jest.mock("./utils/supabase", () => ({
  supabase: {
    auth: {
      onAuthStateChange: jest.fn(),
      signOut: jest.fn(),
    },
  },
}));
jest.mock("./utils/resumeApi", () => ({
  readResume: jest.fn(),
  writeResume: jest.fn(),
}));
jest.mock("./components/Profile/Profile", () => ({ canPrint }) => (
  <button disabled={!canPrint}>Save CV as PDF</button>
));
jest.mock("./components/Header/Header", () => () => null);
jest.mock("./components/Footer/Footer", () => () => null);
jest.mock("./pages/Resume/Resume", () => () => <div>Public resume</div>);
jest.mock("./components/ResumeLogin", () => () => <div>Sign-in required</div>);
jest.mock("./pages/Portfolio/Portfolio", () => (props) => (
  <div>
    <button onClick={() => props.onChange({ ...props.resumeData, name: "Draft" })}>
      Edit draft
    </button>
    <button onClick={props.onSave}>Save draft</button>
  </div>
));

beforeEach(() => {
  window.history.pushState({}, "", `${process.env.PUBLIC_URL || ""}/form`);
  readResume.mockResolvedValue(null);
  writeResume.mockResolvedValue();
});

afterEach(() => jest.clearAllMocks());

test("does not display a loading message while fetching the resume", () => {
  supabase.auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } },
  });
  readResume.mockReturnValue(new Promise(() => {}));

  render(<App />);

  expect(screen.queryByText(/loading/i)).toBeNull();
  expect(screen.getByRole("button", { name: /save cv as pdf/i }).disabled).toBe(true);
});

test("still reports a database loading error", async () => {
  supabase.auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } },
  });
  readResume.mockRejectedValue(new Error("network error"));
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

  render(<App />);

  expect((await screen.findByRole("alert")).textContent).toContain("network error");
  expect(screen.getByRole("button", { name: /save cv as pdf/i }).disabled).toBe(true);
  consoleError.mockRestore();
});

test("enables PDF printing after the published resume loads", async () => {
  supabase.auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } },
  });

  render(<App />);

  await waitFor(() => expect(
    screen.getByRole("button", { name: /save cv as pdf/i }).disabled
  ).toBe(false));
});

test("signed-out visitors cannot open the editor", async () => {
  supabase.auth.onAuthStateChange.mockImplementation((callback) => {
    callback("INITIAL_SESSION", null);
    return { data: { subscription: { unsubscribe: jest.fn() } } };
  });

  render(<App />);

  expect(await screen.findByText("Sign-in required")).toBeTruthy();
  expect(screen.queryByText("Save draft")).toBeNull();
  expect(writeResume).not.toHaveBeenCalled();
});

test("edits remain a draft until explicitly saved", async () => {
  supabase.auth.onAuthStateChange.mockImplementation((callback) => {
    callback("INITIAL_SESSION", { user: { id: "owner" } });
    return { data: { subscription: { unsubscribe: jest.fn() } } };
  });

  render(<App />);
  fireEvent.click(await screen.findByText("Edit draft"));
  expect(writeResume).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Save draft"));
  await waitFor(() => expect(writeResume).toHaveBeenCalledWith(
    expect.objectContaining({ name: "Draft" })
  ));
});

test("a failed save reports the error and retains the draft", async () => {
  supabase.auth.onAuthStateChange.mockImplementation((callback) => {
    callback("INITIAL_SESSION", { user: { id: "owner" } });
    return { data: { subscription: { unsubscribe: jest.fn() } } };
  });
  writeResume.mockRejectedValue(new Error("not authorized"));
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

  render(<App />);
  fireEvent.click(await screen.findByText("Edit draft"));
  fireEvent.click(screen.getByText("Save draft"));

  expect((await screen.findByRole("alert")).textContent).toContain("not authorized");
  fireEvent.click(screen.getByText("Save draft"));
  await waitFor(() => expect(writeResume).toHaveBeenLastCalledWith(
    expect.objectContaining({ name: "Draft" })
  ));
  consoleError.mockRestore();
});
