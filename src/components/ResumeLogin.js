import React, { useState } from "react";
import { Button, Grid, TextField, Typography } from "@material-ui/core";
import { supabase } from "../utils/supabase";

const ResumeLogin = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [sending, setSending] = useState(false);

  const sendLink = async (event) => {
    event.preventDefault();
    setSending(true);
    setMessage("");
    setErrorMessage("");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${window.location.origin}${process.env.PUBLIC_URL || ""}/`,
        },
      });
      if (error) throw error;
      setMessage("Check your email for the sign-in link.");
    } catch (error) {
      console.error("Could not send sign-in link.", error);
      setErrorMessage(`Could not send sign-in link: ${error.message}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <Grid container className="section pb_45 pt_45" spacing={2}>
      <Grid item xs={12}>
        <Typography variant="h6">Sign in to edit</Typography>
        <Typography variant="body2">
          Only the résumé owner can publish changes. Enter the email registered
          with Supabase to receive a sign-in link.
        </Typography>
      </Grid>
      <Grid item xs={12}>
        <form onSubmit={sendLink}>
          <TextField
            id="resume-admin-email"
            label="Admin email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            fullWidth
          />
          <Button type="submit" disabled={sending}>
            {sending ? "Sending..." : "Send sign-in link"}
          </Button>
        </form>
        {message && <Typography role="status">{message}</Typography>}
        {errorMessage && (
          <Typography role="alert" color="error">
            {errorMessage}
          </Typography>
        )}
      </Grid>
    </Grid>
  );
};

export default ResumeLogin;
