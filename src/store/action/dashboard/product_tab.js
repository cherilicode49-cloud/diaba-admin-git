import { MESSAGE, PROFILE } from "../constants/index.js";
import * as api from "../api/index.js";

export const product_analytics_count = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.product_analytics_count(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_monthly_addition_graph = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.product_monthly_addition_graph(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_category_based_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.product_category_based_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_top_selling_variants = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.product_top_selling_variants(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_top_add_to_cart_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.product_top_add_to_cart_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_wishlist_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.product_wishlist_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_recent_inquiry_list_analysis = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.product_recent_inquiry_list_analysis(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};