import defaultResumeData from "./resumeData";
import {
  clearSavedResumeData,
  loadResumeData,
  saveResumeData,
} from "./resumeStorage";

afterEach(() => {
  clearSavedResumeData();
});

test("saves editable résumé details and restores built-in icons", () => {
  const updatedData = {
    ...defaultResumeData,
    name: "Updated name",
    socials: {
      ...defaultResumeData.socials,
      LinkedIn: {
        ...defaultResumeData.socials.LinkedIn,
        text: "Updated link text",
      },
    },
  };

  saveResumeData(updatedData);

  const storedData = JSON.parse(
    localStorage.getItem("react-deploy-resume-data")
  );
  const loadedData = loadResumeData().data;

  expect(storedData.name).toBe("Updated name");
  expect(storedData.socials.LinkedIn.icon).toBeUndefined();
  expect(storedData.services[0].icon).toBeUndefined();
  expect(loadedData.name).toBe("Updated name");
  expect(loadedData.socials.LinkedIn.text).toBe("Updated link text");
  expect(loadedData.socials.LinkedIn.icon).toBe(
    defaultResumeData.socials.LinkedIn.icon
  );
  expect(loadedData.services[0].icon).toBe(defaultResumeData.services[0].icon);
});
