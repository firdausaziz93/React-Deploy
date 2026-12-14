import {
  Button,
  Grid,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@material-ui/core";
import React, { useState } from "react";
import "./Portfolio.css";

const profileFields = [
  { name: "name", label: "Name" },
  { name: "title", label: "Professional title" },
  { name: "birthday", label: "Birthday" },
  { name: "email", label: "Email" },
  { name: "phone", label: "Phone" },
  { name: "address", label: "Address" },
  { name: "photo", label: "Profile image URL or public path" },
  { name: "about", label: "About me", multiline: true, rows: 5 },
];

const arraySections = {
  experiences: {
    label: "Experience",
    fields: [
      { name: "title", label: "Job title and organization" },
      { name: "date", label: "Date or date range" },
      { name: "desc", label: "Description", multiline: true, rows: 5 },
    ],
    newItem: { title: "", date: "", desc: "" },
  },
  education: {
    label: "Education",
    fields: [
      { name: "title", label: "Qualification" },
      { name: "from", label: "School or institution" },
      { name: "date", label: "Date or date range" },
      { name: "cgpa", label: "Grade or additional details" },
    ],
    newItem: { title: "", from: "", date: "", cgpa: "" },
  },
  services: {
    label: "Service",
    fields: [
      { name: "title", label: "Title" },
      { name: "desc", label: "Description", multiline: true, rows: 3 },
    ],
    newItem: { title: "", desc: "" },
  },
  skills: {
    label: "Skill group",
    fields: [
      { name: "title", label: "Group title" },
      {
        name: "desc",
        label: "Skills (one per line)",
        multiline: true,
        rows: 4,
        list: true,
      },
    ],
    newItem: { title: "", desc: [] },
  },
  portfolio: {
    label: "Portfolio project",
    fields: [
      { name: "title", label: "Project title" },
      { name: "tag", label: "Category or tag" },
      { name: "image", label: "Image URL" },
      { name: "desc", label: "Description", multiline: true, rows: 3 },
      {
        name: "links",
        label: "Links (one URL per line)",
        multiline: true,
        rows: 3,
        list: true,
      },
    ],
    newItem: { title: "", tag: "", image: "", desc: "", links: [] },
  },
};

const tabs = [
  { value: "profile", label: "Profile" },
  { value: "socials", label: "Social links" },
  { value: "experiences", label: "Experience" },
  { value: "education", label: "Education" },
  { value: "services", label: "Services" },
  { value: "skills", label: "Skills" },
  { value: "portfolio", label: "Portfolio" },
  { value: "customSections", label: "Custom sections" },
];

const Portfolio = ({
  resumeData,
  onChange,
  onSave,
  onImport,
  onSignOut,
  saving,
  hasLocalData,
  storageMessage,
}) => {
  const [tabValue, setTabValue] = useState("profile");

  const updateProfileField = (field, value) => {
    onChange({ ...resumeData, [field]: value });
  };

  const updateArrayField = (section, index, field, value) => {
    const updatedItems = resumeData[section].map((item, itemIndex) => {
      if (itemIndex !== index) {
        return item;
      }

      if (section === "skills" && field === "desc") {
        return {
          ...item,
          desc: value.split("\n"),
        };
      }

      if (section === "portfolio" && field === "links") {
        return {
          ...item,
          links: value
            .split("\n")
            .map((link, linkIndex) => ({
              ...item.links[linkIndex],
              link,
            })),
        };
      }

      return { ...item, [field]: value };
    });

    onChange({ ...resumeData, [section]: updatedItems });
  };

  const addArrayItem = (section) => {
    onChange({
      ...resumeData,
      [section]: [...resumeData[section], { ...arraySections[section].newItem }],
    });
  };

  const removeArrayItem = (section, index) => {
    onChange({
      ...resumeData,
      [section]: resumeData[section].filter(
        (_, itemIndex) => itemIndex !== index
      ),
    });
  };

  const updateSocial = (key, field, value) => {
    onChange({
      ...resumeData,
      socials: {
        ...resumeData.socials,
        [key]: { ...resumeData.socials[key], [field]: value },
      },
    });
  };

  const addSocial = () => {
    const key = `custom-${Date.now()}`;
    onChange({
      ...resumeData,
      socials: {
        ...resumeData.socials,
        [key]: { title: "New social", text: "", link: "", icon: null },
      },
    });
  };

  const removeSocial = (key) => {
    const socials = { ...resumeData.socials };
    delete socials[key];
    onChange({ ...resumeData, socials });
  };

  const updateCustomSections = (sections) => {
    onChange({ ...resumeData, customSections: sections });
  };

  const updateCustomSection = (sectionIndex, changes) => {
    updateCustomSections(
      resumeData.customSections.map((section, index) =>
        index === sectionIndex ? { ...section, ...changes } : section
      )
    );
  };

  const updateCustomEntry = (sectionIndex, entryIndex, changes) => {
    const section = resumeData.customSections[sectionIndex];
    updateCustomSection(sectionIndex, {
      entries: section.entries.map((entry, index) =>
        index === entryIndex ? { ...entry, ...changes } : entry
      ),
    });
  };

  const renderTextField = (field, value, onFieldChange) => (
    <TextField
      key={field.name}
      id={field.id}
      fullWidth
      label={field.label}
      variant="outlined"
      multiline={field.multiline || false}
      rows={field.rows}
      value={value || ""}
      onChange={(event) => onFieldChange(event.target.value)}
    />
  );

  const renderArraySection = (section) => {
    const config = arraySections[section];
    const items = resumeData[section] || [];

    return (
      <>
        {items.map((item, index) => (
          <Grid container item xs={12} spacing={2} key={`${section}-${index}`}>
            <Grid item xs={12}>
              <Typography variant="subtitle1">
                {config.label} {index + 1}
              </Typography>
            </Grid>
            {config.fields.map((field) => {
              const value = field.list
                ? (item[field.name] || [])
                    .map((entry) => (typeof entry === "string" ? entry : entry.link))
                    .join("\n")
                : item[field.name];

              return (
                <Grid
                  item
                  xs={12}
                  sm={field.multiline ? 12 : 6}
                  key={field.name}
                >
                  {renderTextField(field, value, (nextValue) =>
                    updateArrayField(section, index, field.name, nextValue)
                  )}
                </Grid>
              );
            })}
            <Grid item xs={12}>
              <Button
                color="secondary"
                onClick={() => removeArrayItem(section, index)}
              >
                Remove {config.label.toLowerCase()}
              </Button>
            </Grid>
          </Grid>
        ))}
        <Grid item xs={12}>
          <Button variant="outlined" onClick={() => addArrayItem(section)}>
            Add {config.label.toLowerCase()}
          </Button>
        </Grid>
      </>
    );
  };

  return (
    <Grid container className="section pb_45 pt_45" spacing={2}>
      <Grid item xs={12} className="section_title">
        <span></span>
        <h6 className="section_title_text">Resume Editor</h6>
      </Grid>

      <Grid item xs={12}>
        <Typography variant="body2">
          Changes are a draft until you save them to Supabase. Saved details are
          visible to all visitors.
        </Typography>
        {storageMessage && (
          <Typography role="status" variant="body2" color="textSecondary">
            {storageMessage}
          </Typography>
        )}
        <Button color="primary" variant="contained" onClick={onSave} disabled={saving}>
          {saving ? "Saving..." : "Save to Supabase"}
        </Button>
        {hasLocalData && (
          <Button onClick={onImport} disabled={saving}>
            Import browser data
          </Button>
        )}
        <Button onClick={onSignOut} disabled={saving}>Sign out</Button>
      </Grid>

      <Grid item xs={12}>
        <Tabs
          value={tabValue}
          onChange={(event, newValue) => setTabValue(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          className="custom_tabs"
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.value}
              label={tab.label}
              value={tab.value}
              className={
                tabValue === tab.value
                  ? "customTab_item active"
                  : "customTab_item"
              }
            />
          ))}
        </Tabs>
      </Grid>

      {tabValue === "profile" && (
        <Grid container item xs={12} spacing={2} className="pb_45 pt_45">
          {profileFields.map((field) => (
            <Grid item xs={12} sm={field.multiline ? 12 : 6} key={field.name}>
              {renderTextField(field, resumeData[field.name], (value) =>
                updateProfileField(field.name, value)
              )}
            </Grid>
          ))}
        </Grid>
      )}

      {tabValue === "socials" && (
        <Grid container item xs={12} spacing={2} className="pb_45 pt_45">
          {Object.entries(resumeData.socials).map(([key, social]) => (
            <Grid container item xs={12} spacing={2} key={key}>
              <Grid item xs={12}>
                <Typography variant="subtitle1">
                  {social.title || key}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField(
                  { name: "title", label: "Display name" },
                  social.title || key,
                  (value) => updateSocial(key, "title", value)
                )}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField(
                  { name: "text", label: "Link text" },
                  social.text,
                  (value) => updateSocial(key, "text", value)
                )}
              </Grid>
              <Grid item xs={12}>
                {renderTextField(
                  { name: "link", label: "URL" },
                  social.link,
                  (value) => updateSocial(key, "link", value)
                )}
              </Grid>
              <Grid item xs={12}>
                <Button color="secondary" onClick={() => removeSocial(key)}>
                  Remove social link
                </Button>
              </Grid>
            </Grid>
          ))}
          <Grid item xs={12}>
            <Button variant="outlined" onClick={addSocial}>
              Add social link
            </Button>
          </Grid>
        </Grid>
      )}

      {tabValue === "customSections" && (
        <Grid container item xs={12} spacing={2} className="pb_45 pt_45">
          {resumeData.customSections.map((section, sectionIndex) => (
            <Grid container item xs={12} spacing={2} key={`section-${sectionIndex}`}>
              <Grid item xs={12}>
                <Typography variant="subtitle1">
                  Section {sectionIndex + 1}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                {renderTextField(
                  {
                    name: "sectionTitle",
                    id: `section-${sectionIndex}-title`,
                    label: "Section title",
                  },
                  section.title,
                  (title) => updateCustomSection(sectionIndex, { title })
                )}
              </Grid>
              {section.entries.map((entry, entryIndex) => (
                <Grid
                  container
                  item
                  xs={12}
                  spacing={2}
                  key={`entry-${entryIndex}`}
                >
                  <Grid item xs={12}>
                    <Typography variant="subtitle2">
                      Item {entryIndex + 1}
                    </Typography>
                  </Grid>
                  {[
                    { name: "title", label: "Item title" },
                    { name: "description", label: "Description", multiline: true, rows: 3 },
                    { name: "link", label: "Link URL (optional)" },
                  ].map((field) => (
                    <Grid item xs={12} key={field.name}>
                      {renderTextField(
                        {
                          ...field,
                          id: `section-${sectionIndex}-entry-${entryIndex}-${field.name}`,
                        },
                        entry[field.name],
                        (value) => updateCustomEntry(sectionIndex, entryIndex, {
                          [field.name]: value,
                        })
                      )}
                    </Grid>
                  ))}
                  <Grid item xs={12}>
                    <Button
                      color="secondary"
                      aria-label={`Remove item ${entryIndex + 1} from section ${sectionIndex + 1}`}
                      onClick={() => updateCustomSection(sectionIndex, {
                        entries: section.entries.filter((_, index) => index !== entryIndex),
                      })}
                    >
                      Remove item
                    </Button>
                  </Grid>
                </Grid>
              ))}
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  aria-label={`Add item to section ${sectionIndex + 1}`}
                  onClick={() => updateCustomSection(sectionIndex, {
                    entries: [...section.entries, { title: "", description: "", link: "" }],
                  })}
                >
                  Add item
                </Button>
                <Button
                  color="secondary"
                  aria-label={`Remove section ${sectionIndex + 1}`}
                  onClick={() => updateCustomSections(
                    resumeData.customSections.filter((_, index) => index !== sectionIndex)
                  )}
                >
                  Remove section
                </Button>
              </Grid>
            </Grid>
          ))}
          <Grid item xs={12}>
            <Button
              variant="outlined"
              onClick={() => updateCustomSections([
                ...resumeData.customSections,
                { title: "", entries: [] },
              ])}
            >
              Add section
            </Button>
          </Grid>
        </Grid>
      )}

      {arraySections[tabValue] && (
        <Grid container item xs={12} spacing={2} className="pb_45 pt_45">
          {renderArraySection(tabValue)}
        </Grid>
      )}
    </Grid>
  );
};

export default Portfolio;
