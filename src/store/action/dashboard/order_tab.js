import { MESSAGE, PROFILE } from "../constants/index.js";
import * as api from "../api/index.js";

export const order_status_analytics_count = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.order_status_analytics_count(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const order_monthly_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.order_monthly_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const top_orders_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.top_orders_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const order_source_and_ship_by = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.order_source_and_ship_by(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const top_order_category_based_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.top_order_category_based_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const order_recent_list_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.order_recent_list_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};