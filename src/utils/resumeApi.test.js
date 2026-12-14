import defaultResumeData from "./resumeData";
import { readResume, writeResume } from "./resumeApi";
import { supabase } from "./supabase";

jest.mock("./supabase", () => ({
  supabase: { from: jest.fn() },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test("reads and restores a saved resume", async () => {
  const maybeSingle = jest.fn().mockResolvedValue({
    data: { data: { name: "Updated name" } },
    error: null,
  });
  const eq = jest.fn().mockReturnValue({ maybeSingle });
  const select = jest.fn().mockReturnValue({ eq });
  supabase.from.mockReturnValue({ select });

  const result = await readResume();

  expect(supabase.from).toHaveBeenCalledWith("resume");
  expect(eq).toHaveBeenCalledWith("id", 1);
  expect(result.name).toBe("Updated name");
  expect(result.socials.LinkedIn.icon).toBe(defaultResumeData.socials.LinkedIn.icon);
});

test("reports a missing row and surfaces read failures", async () => {
  const maybeSingle = jest.fn()
    .mockResolvedValueOnce({ data: null, error: null })
    .mockResolvedValueOnce({ data: null, error: new Error("read denied") });
  supabase.from.mockReturnValue({
    select: () => ({ eq: () => ({ maybeSingle }) }),
  });

  await expect(readResume()).resolves.toBeNull();
  await expect(readResume()).rejects.toThrow("read denied");
});

test("saves serializable data and surfaces authorization errors", async () => {
  const upsert = jest.fn()
    .mockResolvedValueOnce({ error: null })
    .mockResolvedValueOnce({ error: new Error("write denied") });
  supabase.from.mockReturnValue({ upsert });
  const customSections = [{
    title: "Awards",
    entries: [{ title: "Winner", description: "2025", link: "" }],
  }];

  await writeResume({ ...defaultResumeData, customSections });
  expect(upsert.mock.calls[0][0].data.socials.LinkedIn.icon).toBeUndefined();
  expect(upsert.mock.calls[0][0].data.photo).toBeUndefined();
  expect(upsert.mock.calls[0][0].data.customSections).toEqual(customSections);
  await expect(writeResume(defaultResumeData)).rejects.toThrow("write denied");
});
