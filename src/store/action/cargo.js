import { CARGO_LIST, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const cargo_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.cargo_create(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const cargo_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.cargo_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const cargo_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.cargo_status_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const all_cargo_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_cargo_list(formData);
    dispatch({ type: CARGO_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
