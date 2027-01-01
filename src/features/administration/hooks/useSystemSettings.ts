import { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import * as Action from "@/store/action/setting";
import { useToast } from "@/hooks/use-toast";
import {
  PolicyData,
  AppDynamicData,
  ImportantNoteData,
  ContainerTermsData,
} from "../types";

export const useSystemSettings = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const [aboutUs, setAboutUs] = useState<PolicyData>({ id: "", content: "" });
  const [terms, setTerms] = useState<PolicyData>({ id: "", content: "" });
  const [privacy, setPrivacy] = useState<PolicyData>({ id: "", content: "" });
  const [refund, setRefund] = useState<PolicyData>({ id: "", content: "" });
  const [appDynamic, setAppDynamic] = useState<AppDynamicData>({
    id: "",
    app_version: "",
    release_note: "",
  });
  const [importantNote, setImportantNote] = useState<ImportantNoteData>({
    id: "",
    note: "",
    note_french: "",
    status: "Active",
  });
  const [containerTerms, setContainerTerms] = useState<ContainerTermsData>({
    id: "",
    terms_en: "",
    terms_fr: "",
    status: "Active",
  });

  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchAllSettings = useCallback(async () => {
    try {
      setLoading(true);
      const [
        aboutRes,
        termsRes,
        privacyRes,
        refundRes,
        appRes,
        noteRes,
        containerRes,
      ] = await Promise.all([
        (dispatch(Action.about_us_list({}) as any) as any),
        (dispatch(Action.terms_and_condition_list({}) as any) as any),
        (dispatch(Action.privacy_policy_list({}) as any) as any),
        (dispatch(Action.refund_policy_list({}) as any) as any),
        (dispatch(Action.admin_app_dynamic_setting({}) as any) as any),
        (dispatch(Action.important_note_list({}) as any) as any),
        (dispatch(Action.container_terms_list_admin({}) as any) as any),
      ]);

      if (isMounted.current) {
        // About Us
        const aboutItem = Array.isArray(aboutRes?.data?.data)
          ? aboutRes.data.data[0]
          : aboutRes?.data?.data;
        if (aboutItem) {
          setAboutUs({
            id: aboutItem.id || "",
            content: aboutItem.about_us || aboutItem.content || "",
          });
        }

        // Terms
        const termsItem = Array.isArray(termsRes?.data?.data)
          ? termsRes.data.data[0]
          : termsRes?.data?.data;
        if (termsItem) {
          setTerms({
            id: termsItem.id || "",
            content: termsItem.terms_and_condition || termsItem.content || "",
          });
        }

        // Privacy
        const privacyItem = Array.isArray(privacyRes?.data?.data)
          ? privacyRes.data.data[0]
          : privacyRes?.data?.data;
        if (privacyItem) {
          setPrivacy({
            id: privacyItem.id || "",
            content: privacyItem.privacy_policy || privacyItem.content || "",
          });
        }

        // Refund
        const refundItem = Array.isArray(refundRes?.data?.data)
          ? refundRes.data.data[0]
          : refundRes?.data?.data;
        if (refundItem) {
          setRefund({
            id: refundItem.id || "",
            content: refundItem.refund_policy || refundItem.content || "",
          });
        }

        // App Dynamic
        const appItem = Array.isArray(appRes?.data?.data)
          ? appRes.data.data[0]
          : appRes?.data?.data;
        if (appItem) {
          setAppDynamic({
            id: appItem.id || "",
            app_version: appItem.app_version || "",
            release_note: appItem.release_note || "",
          });
        }

        // Important Note
        const noteItem = Array.isArray(noteRes?.data?.data)
          ? noteRes.data.data[0]
          : noteRes?.data?.data;
        if (noteItem) {
          setImportantNote({
            id: noteItem.id || "",
            note: noteItem.note || "",
            note_french: noteItem.note_french || "",
            status: noteItem.status === "Active" ? "Active" : "Inactive",
          });
        }

        // Container Terms
        const containerItem = Array.isArray(containerRes?.data?.data)
          ? containerRes.data.data[0]
          : containerRes?.data?.data;
        if (containerItem) {
          setContainerTerms({
            id: containerItem.id || "",
            terms_en: containerItem.terms_en || "",
            terms_fr: containerItem.terms_fr || "",
            status: containerItem.status === "Active" ? "Active" : "Inactive",
          });
        }
      }
    } catch (err) {
      console.error("Error fetching system settings:", err);
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, [dispatch]);

  useEffect(() => {
    fetchAllSettings();
  }, [fetchAllSettings]);

  const updatePolicy = async (
    key: "aboutUs" | "termsAndConditions" | "privacyPolicy" | "refundPolicy",
    id: string,
    content: string
  ): Promise<boolean> => {
    try {
      setSavingKey(key);
      let actionToCall: any;
      let payload: any;

      if (key === "aboutUs") {
        actionToCall = Action.about_us_update;
        payload = { id, about_us: content };
      } else if (key === "termsAndConditions") {
        actionToCall = Action.terms_and_condition_update;
        payload = { id, terms_and_condition: content };
      } else if (key === "privacyPolicy") {
        actionToCall = Action.privacy_policy_update;
        payload = { id, privacy_policy: content };
      } else {
        actionToCall = Action.refund_policy_update;
        payload = { id, refund_policy: content };
      }

      const res = await (dispatch(actionToCall(payload) as any) as any);
      if (res?.status === 200 || res?.status === 201) {
        toast({ title: "Saved", description: "Policy content updated successfully." });
        return true;
      } else {
        toast({
          title: "Error",
          description: res?.message || "Failed to update policy",
          variant: "destructive",
        });
        return false;
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to update policy",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) {
        setSavingKey(null);
      }
    }
  };

  const updateAppDynamic = async (payload: AppDynamicData): Promise<boolean> => {
    try {
      setSavingKey("appDynamic");
      const res = await (dispatch(
        Action.app_dyanmic_setting_update(payload) as any
      ) as any);
      if (res?.status === 200 || res?.status === 201) {
        toast({ title: "Success", description: "App settings updated successfully." });
        return true;
      }
      toast({
        title: "Error",
        description: res?.message || "Failed to update app settings",
        variant: "destructive",
      });
      return false;
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to update app settings",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) setSavingKey(null);
    }
  };

  const updateImportantNote = async (
    payload: ImportantNoteData
  ): Promise<boolean> => {
    try {
      setSavingKey("importantNote");
      const res = await (dispatch(
        Action.important_note_update(payload) as any
      ) as any);
      if (res?.status === 200 || res?.status === 201) {
        toast({
          title: "Success",
          description: "Important Note broadcast updated successfully.",
        });
        return true;
      }
      toast({
        title: "Error",
        description: res?.message || "Failed to update announcement",
        variant: "destructive",
      });
      return false;
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to update announcement",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) setSavingKey(null);
    }
  };

  const updateContainerTerms = async (
    payload: ContainerTermsData
  ): Promise<boolean> => {
    try {
      setSavingKey("containerTerms");
      const formData = new FormData();
      if (payload.id) formData.append("id", payload.id);
      formData.append("terms_en", payload.terms_en);
      formData.append("terms_fr", payload.terms_fr);
      formData.append("status", payload.status);

      const res = await (dispatch(
        Action.container_create_update(formData) as any
      ) as any);
      if (res?.status === 200 || res?.status === 201) {
        toast({
          title: "Success",
          description: "Container terms updated successfully.",
        });
        return true;
      }
      toast({
        title: "Error",
        description: res?.message || "Failed to update container terms",
        variant: "destructive",
      });
      return false;
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to update container terms",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) setSavingKey(null);
    }
  };

  return {
    aboutUs,
    setAboutUs,
    terms,
    setTerms,
    privacy,
    setPrivacy,
    refund,
    setRefund,
    appDynamic,
    setAppDynamic,
    importantNote,
    setImportantNote,
    containerTerms,
    setContainerTerms,
    loading,
    savingKey,
    refreshAllSettings: fetchAllSettings,
    updatePolicy,
    updateAppDynamic,
    updateImportantNote,
    updateContainerTerms,
  };
};
