import { CHATAGENTCREATE, CHATAGENTCUSLIST, CHATAGENTLIST, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const chat_agent_register = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_agent_register(formData);
    dispatch({ type: CHATAGENTCREATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const chat_agent_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_agent_update(formData);
    dispatch({ type: CHATAGENTCREATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const chat_agent_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_agent_status_update(formData);
    dispatch({ type: CHATAGENTCREATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const chat_agent_credentials_resend = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_agent_credentials_resend(formData);
    dispatch({ type: CHATAGENTCREATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const chat_agent_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_agent_list(formData);
    dispatch({ type: CHATAGENTLIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const user_assigned_agent_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.user_assigned_agent_list(formData);
    dispatch({ type: CHATAGENTCUSLIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};