import { useAuth } from "@clerk/expo";
import { useEffect, useState } from "react";
import { useSupabase } from "./useSupabase";

export function useSavedProperty(propertyId: string, onUnsave?: () => void) {
  const { userId } = useAuth();
  const authSupabase = useSupabase();

  const [isSaved, setIsSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const checkIfSaved = async () => {
    if (!userId) return;

    const { data, error } = await authSupabase
      .from("saved_properties")
      .select("id")
      .eq("user_clerk_id", userId)
      .eq("property_id", propertyId)
      .maybeSingle();
    console.log("Insert Data:", data);
    console.log("Insert Error:", error);
    // setIsSaved(!!data);
    if (error) {
      console.error("Check saved error:", error);
      return;
    }
    if (!error) {
      setIsSaved(!!data);
    }
  };

  useEffect(() => {
    checkIfSaved();
  }, [propertyId, userId]);

  const toggleSave = async () => {
    if (!userId || saveLoading) return;
    setSaveLoading(true);

    if (isSaved) {
      const { error } = await authSupabase
        .from("saved_properties")
        .delete()
        .eq("user_clerk_id", userId)
        .eq("property_id", propertyId);
      console.log(error);
      //   setIsSaved(false);
      //   onUnsave?.();

      if (!error) {
        setIsSaved(false);
        onUnsave?.();
      }
    } else {
      await authSupabase.from("saved_properties").insert({
        user_clerk_id: userId,
        property_id: propertyId,
      });
      setIsSaved(true);
    }

    setSaveLoading(false);
  };

  return { isSaved, saveLoading, toggleSave };
}
