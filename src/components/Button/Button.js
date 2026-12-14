import React from "react";
import { Button } from "@material-ui/core";

import "./button.css";

const CustomButton = ({ text, icon, onclick, disabled }) => {
  return (
    <Button
      className="custom_btn"
      endIcon={icon ? <div className="btn_icon_container">{icon}</div> : null}
      onClick={onclick}
      disabled={disabled}
    >
      <span className="btn_text">{text}</span>
    </Button>
  );
};

export default CustomButton;
