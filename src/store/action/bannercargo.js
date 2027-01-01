import { BANNER_LIST, MESSAGE } from "../constants/index.js";
import * as api from "../api/index.js";

export const payment_cargo_banner_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.payment_cargo_banner_create(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const payment_cargo_banner_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.payment_cargo_banner_update(formData);
    dispatch({ type: MESSAGE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const all_payment_cargo_banner_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_payment_cargo_banner_list(formData);
    dispatch({ type: BANNER_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
