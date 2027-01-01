import { MESSAGE, PROFILE } from "../constants/index.js";
import * as api from "../api/index.js";

export const vendor_analytics_count = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_analytics_count(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_monthly_user = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_monthly_user(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const top_vendor_net_profit = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.top_vendor_net_profit(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const categories_wise_vendor = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.categories_wise_vendor(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_list_analyse = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_list_analyse(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
