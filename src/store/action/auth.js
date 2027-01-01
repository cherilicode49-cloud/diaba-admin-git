import { MESSAGE, PROFILE } from "../constants/index.js";
import * as api from "../api/index.js";

export const admin_login = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.admin_login(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_login = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.vendor_login(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const chat_agent_login = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_agent_login(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const chat_agent_password_change = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_agent_password_change(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
