import { Container, Grid, Typography } from "@material-ui/core";
import React, { useEffect, useState } from "react";
import Profile from "./components/Profile/Profile";
import Header from "./components/Header/Header";
import Portfolio from "./pages/Portfolio/Portfolio";
import Footer from "./components/Footer/Footer";
import Resume from "./pages/Resume/Resume";
import ResumeLogin from "./components/ResumeLogin";
import { BrowserRouter as Router, Switch, Route } from "react-router-dom";
import defaultResumeData from "./utils/resumeData";
import { loadResumeData } from "./utils/resumeStorage";
import { readResume, writeResume } from "./utils/resumeApi";
import { supabase } from "./utils/supabase";

import "./App.css";

function App() {
  const [resumeData, setResumeData] = useState(defaultResumeData);
  const [draft, setDraft] = useState(defaultResumeData);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadStatus, setLoadStatus] = useState("loading");
  const [hasCloudData, setHasCloudData] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [localData] = useState(loadResumeData);

  useEffect(() => {
    if (!supabase) {
      setLoadStatus("error");
      setAuthReady(true);
      setErrorMessage("Supabase is not configured. See the README for setup.");
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (active) {
          setSession(currentSession);
          setAuthReady(true);
        }
      }
    );

    readResume().then((data) => {
      if (!active) return;
      setResumeData(data || defaultResumeData);
      setDraft(data || defaultResumeData);
      setHasCloudData(Boolean(data));
      setLoadStatus("ready");
      if (!data) {
        setMessage("No résumé has been published to Supabase yet.");
      }
    }).catch((error) => {
      console.error("Could not load résumé from Supabase.", error);
      if (active) {
        setLoadStatus("error");
        setErrorMessage(`Could not load résumé from Supabase: ${error.message}`);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const saveDraft = async () => {
    setSaving(true);
    setMessage("");
    setErrorMessage("");
    try {
      await writeResume(draft);
      setResumeData(draft);
      setHasCloudData(true);
      setMessage("Résumé saved to Supabase and visible to visitors.");
    } catch (error) {
      console.error("Could not save résumé to Supabase.", error);
      setErrorMessage(`Could not save résumé to Supabase: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const importLocal = () => {
    if (hasCloudData && !window.confirm(
      "Replace your current draft with this browser's saved résumé? You must still click Save to publish it."
    )) return;
    setDraft(localData.data);
    setMessage("Browser data loaded into the draft. Click Save to publish it.");
    setErrorMessage("");
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setDraft(resumeData);
      setMessage("");
      setErrorMessage("");
    } catch (error) {
      console.error("Could not sign out.", error);
      setErrorMessage(`Could not sign out: ${error.message}`);
    }
  };

  return (
    <Container className={"top_60"}>
      <Router basename={process.env.PUBLIC_URL}>
        <Header resumeData={resumeData} isAuthenticated={Boolean(session)} />
        {loadStatus === "loading" && (
          <Typography role="status">Loading résumé from Supabase...</Typography>
        )}
        {errorMessage && (
          <Typography role="alert" color="error">{errorMessage}</Typography>
        )}
        <Grid container spacing={7}>
          <Grid item xs={12} sm={4} md={4} lg={3}>
            <Profile resumeData={resumeData} />
          </Grid>
          <Grid item xs zeroMinWidth>
            <div className="main-content cointainer_shadow">
              <Switch>
                <Route path="/form">
                  {loadStatus === "ready" && authReady && (
                    session ? (
                      <Portfolio
                        resumeData={draft}
                        onChange={setDraft}
                        onSave={saveDraft}
                        onImport={importLocal}
                        onSignOut={signOut}
                        saving={saving}
                        hasLocalData={localData.hasSaved}
                        storageMessage={message || localData.message}
                      />
                    ) : <ResumeLogin />
                  )}
                </Route>
                <Route path="/">
                  <Resume resumeData={resumeData} />
                </Route>
              </Switch>
            </div>

            <Footer resumeData={resumeData} />
          </Grid>
        </Grid>
      </Router>
    </Container>
  );
}

export default App;
