import { MESSAGE, PROFILE } from "../constants/index.js";
import * as api from "../api/index.js";

export const dashboard_overview = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.dashboard_overview(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const dashboard_order_status_graph = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.dashboard_order_status_graph(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const monthly_dashboard_revenue_graph = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.monthly_dashboard_revenue_graph(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const dashboard_platform_module_count = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.dashboard_platform_module_count(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const dashboard_currencry_exchange_rate_base = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.dashboard_currencry_exchange_rate_base(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};