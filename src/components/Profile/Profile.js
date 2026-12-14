import { Typography } from "@material-ui/core";
import React from "react";
import "./Profile.css";
import CustomTimeline, { CustomTimelineSeparator } from "../Timeline/Timeline";
import PersonOutlineOutlinedIcon from "@material-ui/icons/PersonOutlineOutlined";
import TimelineItem from "@material-ui/lab/TimelineItem";
import TimelineContent from "@material-ui/lab/TimelineContent";
import CustomButton from "../Button/Button";
import GetAppOutlinedIcon from "@material-ui/icons/GetAppOutlined";

const CustomTimelineItem = ({ title, text, link }) => (
  <TimelineItem className={"timeline_firstItem"}>
    <CustomTimelineSeparator />
    <TimelineContent className="timeline_content">
      {link ? (
        <Typography className="timelineItem_text">
          <span>{title}: </span>{" "}
          <a href={link} target="_blank" rel="noreferrer">
            {text}
          </a>
        </Typography>
      ) : (
        <Typography className="timelineItem_text">
          <span>{title}:</span> {text}
        </Typography>
      )}
    </TimelineContent>
  </TimelineItem>
);

const Profile = ({ resumeData }) => {
  const downloadCv = () => {
    if (resumeData.cvFile) {
      window.open(resumeData.cvFile, "_blank", "noopener,noreferrer");
    }
    return false;
  };

  return (
    <div className="profile container_shadow">
      <div className="profile_name">
        <Typography className="name">{resumeData.name}</Typography>
        <Typography className="title">{resumeData.title}</Typography>
      </div>

      <figure className="profile_image">
        <img src={resumeData.photo} alt={`${resumeData.name} profile`} />
      </figure>

      <div className="profile_information">
        <CustomTimeline icon={<PersonOutlineOutlinedIcon />}>
          <CustomTimelineItem title="Name" text={resumeData.name} />
          <CustomTimelineItem title="Title" text={resumeData.title} />
          <CustomTimelineItem title="Birthday" text={resumeData.birthday} />
          <CustomTimelineItem title="Email" text={resumeData.email} />
          <CustomTimelineItem title="Phone" text={resumeData.phone} />
          {Object.entries(resumeData.socials).map(([key, social]) => (
            <CustomTimelineItem
              key={key}
              title={social.title || key}
              text={social.text || social.title}
              link={social.link}
            />
          ))}
        </CustomTimeline>
        <div className="button_container">
          {/* <a href="src/files/FIRDAUS-CV-.pdf" download="FIRDAUS-CV-.pdf"> */}
          <CustomButton
            text={"Download CV"}
            icon={<GetAppOutlinedIcon />}
            onclick={downloadCv}
          ></CustomButton>
          {/* </a> */}
        </div>
      </div>
    </div>
  );
};

export default Profile;
