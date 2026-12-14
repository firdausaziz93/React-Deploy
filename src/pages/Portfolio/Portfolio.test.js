import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Portfolio from "./Portfolio";
import defaultResumeData from "../../utils/resumeData";

test("adds, edits and removes custom sections and their items", () => {
  const save = jest.fn();
  const Editor = () => {
    const [data, setData] = useState(defaultResumeData);
    return (
      <Portfolio
        resumeData={data}
        onChange={setData}
        onSave={() => save(data)}
        onSignOut={() => {}}
        saving={false}
      />
    );
  };
  render(<Editor />);

  fireEvent.click(screen.getByText("Custom sections"));
  fireEvent.click(screen.getByText("Add section"));
  fireEvent.change(screen.getByLabelText("Section title"), {
    target: { value: "Certifications" },
  });
  fireEvent.click(screen.getByLabelText("Add item to section 1"));
  fireEvent.change(screen.getByLabelText("Item title"), {
    target: { value: "Cloud certificate" },
  });
  fireEvent.change(screen.getByLabelText("Description"), {
    target: { value: "Completed training" },
  });
  fireEvent.change(screen.getByLabelText("Link URL (optional)"), {
    target: { value: "https://example.com/certificate" },
  });
  fireEvent.click(screen.getByLabelText("Add item to section 1"));
  fireEvent.click(screen.getByLabelText("Remove item 2 from section 1"));
  fireEvent.click(screen.getByText("Add section"));
  fireEvent.click(screen.getByLabelText("Remove section 2"));
  fireEvent.click(screen.getByText("Save to Supabase"));

  expect(save.mock.calls[0][0].customSections).toEqual([
    {
      title: "Certifications",
      entries: [{
        title: "Cloud certificate",
        description: "Completed training",
        link: "https://example.com/certificate",
      }],
    },
  ]);
});
