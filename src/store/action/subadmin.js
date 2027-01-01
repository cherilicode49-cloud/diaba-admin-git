import { MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const sub_admin_register = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_register(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const sub_admin_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const sub_admin_delete = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_delete(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const subadmin_credentials_resend = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.subadmin_credentials_resend(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const sub_admin_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_list(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const sub_admin_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_status_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const sub_admin_module_rights_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_module_rights_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const sub_admin_module_rights_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_module_rights_list(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const sub_admin_module_rights = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.sub_admin_module_rights(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
