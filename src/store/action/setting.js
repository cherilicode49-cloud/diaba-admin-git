import {
  MESSAGE,
  ABOUT_US,
  TERMSADNCONDITION,
  PRIVACYPOLICE,
  REFUNDPOLICY,
  ABOUT_US_UPDATE,
  TERMSADNCONDITION_UPDATE,
  PRIVACYPOLICE_UPDATE,
  REFUNDPOLICY_UPDATE,
  IMPORTANT_NOTE_LIST,
  ADMIN_APP_DYNAMIC_SETTING,
  IMPORTANT_NOTE_UPDATE,
  APP_DYNAMIC_SETTING_UPDATE,
} from "../constants/index.js";
import * as api from "../api/index.js";

export const terms_and_condition_list =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.terms_and_condition_list(formData);
      dispatch({ type: TERMSADNCONDITION, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const refund_policy_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.refund_policy_list(formData);
    dispatch({ type: REFUNDPOLICY, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const privacy_policy_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.privacy_policy_list(formData);
    dispatch({ type: PRIVACYPOLICE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const about_us_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.about_us_list(formData);
    dispatch({ type: ABOUT_US, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const important_note_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.important_note_list(formData);
    dispatch({ type: IMPORTANT_NOTE_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const admin_app_dynamic_setting = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.admin_app_dynamic_setting(formData);
    dispatch({ type: ADMIN_APP_DYNAMIC_SETTING, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const about_us_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.about_us_update(formData);
    dispatch({ type: ABOUT_US_UPDATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const privacy_policy_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.privacy_policy_update(formData);
      dispatch({ type: PRIVACYPOLICE_UPDATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const refund_policy_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.refund_policy_update(formData);
      dispatch({ type: REFUNDPOLICY_UPDATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const terms_and_condition_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.terms_and_condition_update(formData);
      dispatch({ type: TERMSADNCONDITION_UPDATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const important_note_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.important_note_update(formData);
      dispatch({ type: IMPORTANT_NOTE_UPDATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const app_dyanmic_setting_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.app_dyanmic_setting_update(formData);
      dispatch({ type: APP_DYNAMIC_SETTING_UPDATE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };

export const container_terms_list_admin = (formData) => async (dispatch) => {
  try {
    const data = await api.container_terms_list_admin(formData);
    return data;
  } catch (error) {
    console.error("Error fetching container terms:", error);
    return error.response;
  }
};

export const container_create_update = (formData) => async (dispatch) => {
  try {
    const data = await api.container_create_update(formData);
    return data;
  } catch (error) {
    console.error("Error creating/updating container terms:", error);
    return error.response;
  }
};
