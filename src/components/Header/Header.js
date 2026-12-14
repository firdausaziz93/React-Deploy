import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Nav, Navbar } from "react-bootstrap";
import { NavLink, withRouter } from "react-router-dom";
import { HomeRounded, Telegram } from "@material-ui/icons";
import CustomButton from "../Button/Button";
import "./Header.css";

const Header = ({ location, resumeData, isAuthenticated }) => {
  const pathName = location?.pathname;
  const showEditorLink =
    isAuthenticated || new URLSearchParams(location.search).get("admin") === "1";

  const routeChange = () => {
    const phone = resumeData.phone.replace(/\D/g, "").replace(/^0/, "6");
    const message = encodeURIComponent(
      "Interested to hire you for my company."
    );
    window.open(
      `https://api.whatsapp.com/send?phone=${phone}&text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <Navbar expand="lg" sticky="top" className="header">
      {/* home link */}
      <Nav.Link as={NavLink} to="/" className="header_navlink">
        <Navbar.Brand className="header_home">
          <HomeRounded />
        </Navbar.Brand>
      </Nav.Link>

      <Navbar.Toggle />

      <Navbar.Collapse>
        <Nav className="header_left">
          {/* resume */}
          <Nav.Link
            as={NavLink}
            to="/"
            className={pathName === "/" ? "header_link_active" : "header_link"}
          >
            Resume
          </Nav.Link>

          {showEditorLink && (
            <Nav.Link
              as={NavLink}
              to="/form"
              className={
                pathName === "/form" ? "header_link_active" : "header_link"
              }
            >
              Form
            </Nav.Link>
          )}
        </Nav>

        <div className="header_right">
          {Object.entries(resumeData.socials).map(([key, social]) => (
            <a key={key} href={social.link} target="_blank" rel="noreferrer">
              {social.icon || social.title || key}
            </a>
          ))}
          <CustomButton
            text={"Hire Me"}
            icon={<Telegram />}
            onclick={routeChange}
          ></CustomButton>
        </div>
      </Navbar.Collapse>
    </Navbar>
  );
};

export default withRouter(Header);
