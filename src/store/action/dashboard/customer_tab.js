import { MESSAGE, PROFILE } from "../constants/index.js";
import * as api from "../api/index.js";

export const customer_analytics_count = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.customer_analytics_count(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const monthly_customer_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.monthly_customer_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const customer_by_country_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.customer_by_country_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const customer_top_spenders_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.customer_top_spenders_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const customer_order_frequency_distribution_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.customer_order_frequency_distribution_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const customer_recent_registered_list_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.customer_recent_registered_list_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};