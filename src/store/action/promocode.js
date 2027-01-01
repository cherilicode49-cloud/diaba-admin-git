import {  MESSAGE, PROMOCODE_LIST } from "../constants/index.js";
import * as api from "../api/index.js";

export const promocode_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.promocode_create(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const promocode_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.promocode_status_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const all_promocode_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_promocode_list(formData);
    dispatch({ type: PROMOCODE_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

