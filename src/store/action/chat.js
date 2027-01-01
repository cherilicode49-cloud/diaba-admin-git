import { CHATASSIGN, CHATFILEUPLOAD, CHATHISTORY, CHATHISTORYADMIN, CHATROOM, CHATROOMAGENT, CHATROOMUPDATE, CHATSENIOR, CUSTOMER, CUSTOMER_DETAIL, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const chat_room_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_room_list(formData);
    dispatch({ type: CHATROOM, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const chat_history = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_history(formData);
    dispatch({ type: CHATHISTORY, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const create_message = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.create_message(formData);
    dispatch({ type: CHATFILEUPLOAD, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const agent_chat_room_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.agent_chat_room_list(formData);
    dispatch({ type: CHATROOMAGENT, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const senior_chat_agent_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.senior_chat_agent_list(formData);
    dispatch({ type: CHATSENIOR, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const chat_assign_to_agent = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_assign_to_agent(formData);
    dispatch({ type: CHATASSIGN, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const chat_room_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_room_update(formData);
    dispatch({ type: CHATROOMUPDATE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const chat_room_and_agent_history = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.chat_room_and_agent_history(formData);
    dispatch({ type: CHATHISTORYADMIN, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

