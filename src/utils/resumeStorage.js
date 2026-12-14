import defaultResumeData from "./resumeData";

const STORAGE_KEY = "react-deploy-resume-data";

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export const mergeSavedData = (savedData) => {
  if (!isRecord(savedData)) {
    throw new Error("Saved resume data must be an object.");
  }
  const data = { ...defaultResumeData, ...savedData };
  const socials = isRecord(savedData.socials)
    ? savedData.socials
    : defaultResumeData.socials;

  data.socials = Object.fromEntries(
    Object.entries(socials)
      .filter(([, social]) => isRecord(social))
      .map(([name, social]) => [
        name,
        {
          ...defaultResumeData.socials[name],
          ...social,
          icon: defaultResumeData.socials[name]?.icon || null,
        },
      ])
  );

  const services = Array.isArray(savedData.services)
    ? savedData.services
    : defaultResumeData.services;
  data.services = services.filter(isRecord).map((service, index) => ({
    ...defaultResumeData.services[index],
    ...service,
    icon: defaultResumeData.services[index]?.icon || null,
  }));

  const portfolio = Array.isArray(savedData.portfolio)
    ? savedData.portfolio
    : defaultResumeData.portfolio;
  data.portfolio = portfolio.filter(isRecord).map((item, index) => {
    const defaultItem = defaultResumeData.portfolio[index] || {};
    const links = Array.isArray(item.links) ? item.links : [];

    return {
      ...defaultItem,
      ...item,
      links: links.filter(isRecord).map((link, linkIndex) => ({
        ...defaultItem.links?.[linkIndex],
        ...link,
        icon: defaultItem.links?.[linkIndex]?.icon || null,
      })),
    };
  });

  ["experiences", "education", "skills"].forEach((section) => {
    data[section] = Array.isArray(savedData[section])
      ? savedData[section].filter(isRecord)
      : defaultResumeData[section];
  });

  if (savedData.customSections !== undefined) {
    if (!Array.isArray(savedData.customSections)) {
      throw new Error("Custom sections must be an array.");
    }
    data.customSections = savedData.customSections.map((section) => {
      if (!isRecord(section) || !Array.isArray(section.entries) ||
          !section.entries.every(isRecord)) {
        throw new Error("Custom section entries are invalid.");
      }
      return section;
    });
  }

  return data;
};

export const getSerializableData = (data) => {
  const result = {
    ...data,
    socials: Object.fromEntries(
      Object.entries(data.socials).map(([name, social]) => {
        const { icon, ...editableSocial } = social;
        return [name, editableSocial];
      })
    ),
    services: data.services.map(({ icon, ...service }) => service),
    portfolio: data.portfolio.map((item) => ({
      ...item,
      links: item.links.map(({ icon, ...link }) => link),
    })),
  };

  if (result.photo === defaultResumeData.photo) delete result.photo;
  if (result.cvFile === defaultResumeData.cvFile) delete result.cvFile;
  return result;
};

export const loadResumeData = () => {
  try {
    const storedData = window.localStorage.getItem(STORAGE_KEY);
    if (!storedData) {
      return { data: defaultResumeData, message: "", hasSaved: false };
    }

    const parsedData = JSON.parse(storedData);
    if (!isRecord(parsedData)) {
      throw new Error("Saved resume data must be an object.");
    }

    return { data: mergeSavedData(parsedData), message: "", hasSaved: true };
  } catch (error) {
    console.error("Could not load saved resume data.", error);
    return {
      data: defaultResumeData,
      message: "Could not load saved edits. Showing the original resume data.",
      hasSaved: false,
    };
  }
};

export const saveResumeData = (data) => {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(getSerializableData(data))
  );
};

export const clearSavedResumeData = () => {
  window.localStorage.removeItem(STORAGE_KEY);
};
