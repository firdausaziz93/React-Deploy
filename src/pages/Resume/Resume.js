import React, { useEffect, useState } from "react";
import "./Resume.css";
import { Grid, Icon, Typography, Paper, TextField } from "@material-ui/core";
import CustomTimeline, {
  CustomTimelineSeparator,
} from "../../components/Timeline/Timeline";
import WorkIcon from "@material-ui/icons/Work";
import {
  TimelineContent,
  TimelineItem,
  TimelineDot,
} from "@material-ui/lab";
import SchoolIcon from "@material-ui/icons/School";
import CustomButton from "../../components/Button/Button";

const webUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch (error) {
    return null;
  }
};

const ProjectCard = ({ project }) => {
  const [imageError, setImageError] = useState(false);
  const imageUrl = webUrl(project.image);
  const links = Array.isArray(project.links) ? project.links : [];

  useEffect(() => setImageError(false), [project.image]);

  return (
    <article className="portfolio_card">
      {project.image && (
        imageUrl && !imageError ? (
          <img
            className="portfolio_image"
            src={imageUrl}
            alt={`${project.title || "Project"} preview`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="portfolio_image_fallback">Image unavailable</div>
        )
      )}
      <div className="portfolio_card_body">
        {project.tag && <span className="portfolio_tag">{project.tag}</span>}
        <Typography variant="h6" className="portfolio_title">
          {project.title}
        </Typography>
        <Typography variant="body2" className="portfolio_description">
          {project.desc}
        </Typography>
        <div className="portfolio_links">
          {links.map(({ link }, index) => {
            if (!link) return null;
            if (typeof link !== "string") {
              return <span key={index}>Invalid project link</span>;
            }
            if (!link.trim()) return null;
            const href = webUrl(link);
            return href ? (
              <a key={index} href={href} target="_blank" rel="noopener noreferrer">
                View project{links.length > 1 ? ` ${index + 1}` : ""}
              </a>
            ) : <span key={index}>Invalid project link</span>;
          })}
        </div>
      </div>
    </article>
  );
};

const EducationTimeline = ({ education }) => (
  <CustomTimeline title="Education" icon={<SchoolIcon />}>
    {education.map((edu, index) => (
      <TimelineItem key={`education-${index}`}>
        <CustomTimelineSeparator />
        <TimelineContent className="timeline_content">
          <Typography className="timeline_title">
            {edu.title}
          </Typography>
          <Typography variant="caption" className="timeline_date">
            {edu.from}
          </Typography>
          <Typography variant="body2" className="timeline_date">
            {edu.date}
          </Typography>
          <Typography variant="body2" className="timeline_desc">
            {edu.cgpa}
          </Typography>
        </TimelineContent>
      </TimelineItem>
    ))}
  </CustomTimeline>
);

const Resume = ({ resumeData }) => {
  return (
    <>
      {/* about me */}
      <Grid container className="section pb_45 pt_45">
        <Grid item className="section_title mb_30">
          <span></span>
          <h6 className="section_title_text">About Me!</h6>
        </Grid>
        <Grid item xs={12}>
          <Typography variant="body2" className="aboutme_text">
            {resumeData.about}
          </Typography>
        </Grid>
      </Grid>

      <Grid container className="section pb_45 print-education">
        <Grid item xs={12}>
          <EducationTimeline education={resumeData.education} />
        </Grid>
      </Grid>

      {/* education and experiences */}
      <Grid container className="section pb_45 print-work-section">
        <Grid item className="section_title mb_30">
          <span></span>
          <h6 className="section_title_text">Resume</h6>
        </Grid>

        <Grid item xs={12}>
          <Grid container className="resume_timeline">
            {/* experiences */}
            <Grid item sm={12} md={6}>
              <CustomTimeline title="Work Experiences" icon={<WorkIcon />}>
                {resumeData.experiences.map((exp, index) => (
                  <TimelineItem key={`experience-${index}`}>
                    <CustomTimelineSeparator />
                    <TimelineContent className="timeline_content">
                      <Typography className="timeline_title">
                        {exp.title}
                      </Typography>
                      <Typography variant="caption" className="timeline_date">
                        {exp.date}
                      </Typography>
                      <Typography variant="body2" className="timeline_desc">
                        {exp.desc}
                      </Typography>
                    </TimelineContent>
                  </TimelineItem>
                ))}
              </CustomTimeline>
            </Grid>

            {/* education */}
            <Grid item sm={12} md={6} className="screen-education">
              <EducationTimeline education={resumeData.education} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* services */}
      <Grid container className="section pb_45">
        <Grid item className="section_title mb_30">
          <span></span>
          <h6 className="section_title_text">My Services</h6>
        </Grid>

        <Grid item xs={12}>
          <Grid container spacing={3} justify="space-around" className="print-two-columns">
            {resumeData.services.map((service, index) => (
              <Grid item key={`service-${index}`} xs={12} sm={3} md={3}>
                <div className="service">
                  <Icon className="service_icon">{service.icon}</Icon>
                  <Typography className="service_title" variant="h6">
                    {service.title}
                  </Typography>
                  <Typography className="service_desc" variant="body2">
                    {service.desc}
                  </Typography>
                </div>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      {/* skill */}
      <Grid
        container
        justify="space-between"
        className="section graybg pb_45 p_50"
      >
        <Grid item xs={12}>
          <Grid container justify="space-between" spacing={3} className="print-two-columns">
            {resumeData.skills.map((skill, index) => (
              <Grid item key={`skill-${index}`} xs={12} sm={6} md={3}>
                <Paper elevation={0} className="skill">
                  <Typography variant="h6" className="skill_title">
                    {skill.title}
                  </Typography>
                  {skill.desc.map((element, index) => (
                    <Typography key={`skill-${index}`} variant="body2" className="skill_desc">
                      <TimelineDot
                        variant="outlined"
                        className="timeline_dot"
                      />
                      {element}
                    </Typography>
                  ))}
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      {resumeData.portfolio.length > 0 && (
        <Grid container className="section pb_45">
          <Grid item className="section_title mb_30">
            <span></span>
            <h6 className="section_title_text">Portfolio</h6>
          </Grid>
          <Grid item xs={12}>
            <Grid container spacing={3} className="print-two-columns">
              {resumeData.portfolio.map((project, index) => (
                <Grid item xs={12} sm={6} key={`project-${index}`}>
                  <ProjectCard project={project} />
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      )}

      {resumeData.customSections.map((section, index) => (
        <Grid container className="section pb_45" key={`section-${index}`}>
          <Grid item className="section_title mb_30">
            <span></span>
            <h6 className="section_title_text">{section.title}</h6>
          </Grid>
          <Grid item xs={12}>
            <Grid container spacing={3} className="print-two-columns">
              {section.entries.map((entry, entryIndex) => {
                const href = webUrl(entry.link);
                return (
                  <Grid item xs={12} sm={6} key={`entry-${entryIndex}`}>
                    <article className="custom_section_card">
                      <Typography variant="h6" className="portfolio_title">
                        {entry.title}
                      </Typography>
                      <Typography variant="body2" className="portfolio_description">
                        {entry.description}
                      </Typography>
                      {entry.link && (
                        href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer">
                            View details
                          </a>
                        ) : <span>Invalid link</span>
                      )}
                    </article>
                  </Grid>
                );
              })}
            </Grid>
          </Grid>
        </Grid>
      ))}

      {/* contact */}
      <Grid container spacing={6} className="section contact-section pt_45 pb_45">
        <Grid item xs={12} lg={7} className="contact-form">
          <Grid container>
            <Grid item className="section_title mb_30">
              <span></span>
              <h6 className="section_title_text">Contact Form</h6>
            </Grid>

            <Grid item xs={12}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth name="name" label="Name" />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth name="email" label="Email" />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="message"
                    label="Message"
                    multiline
                    rows={3}
                  />
                </Grid>
                <Grid item xs={12}>
                  <CustomButton text="Submit" />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Grid container>
            <Grid item className="section_title mb_30">
              <span></span>
              <h6 className="section_title_text">Contact Information</h6>
            </Grid>

            <Grid item xs={12}>
              <Grid container>
                <Grid item xs={12}>
                  <Typography className="contact_info_item">
                    <span>Address: </span> {resumeData.address}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography className="contact_info_item">
                    <span>Phone: </span> {resumeData.phone}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography className="contact_info_item">
                    <span>Email: </span> {resumeData.email}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <Grid container className="contactInfo_socialsContainer">
                {Object.entries(resumeData.socials).map(([key, social]) => (
                  <Grid item key={key} className="contactInfo_social">
                    <a href={social.link}>
                      {social.icon || social.title || key}
                    </a>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

export default Resume;
