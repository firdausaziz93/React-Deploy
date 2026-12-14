import { supabase } from "./supabase";
import { getSerializableData, mergeSavedData } from "./resumeStorage";

export const readResume = async () => {
  const { data, error } = await supabase
    .from("resume")
    .select("data")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;
  return data ? mergeSavedData(data.data) : null;
};

export const writeResume = async (resume) => {
  const { error } = await supabase.from("resume").upsert({
    id: 1,
    data: getSerializableData(resume),
  });

  if (error) throw error;
};
