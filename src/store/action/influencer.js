import { INFLUENCER_LIST, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const influencer_register = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.influencer_register(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const influencer_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.influencer_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const influencer_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.influencer_status_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const all_influencer_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_influencer_list(formData);
    dispatch({ type: INFLUENCER_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
