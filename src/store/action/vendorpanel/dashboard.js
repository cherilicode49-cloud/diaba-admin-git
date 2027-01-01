import { LAST_TWELVE_MONTHS_PERFORMANCE, MESSAGE, MONTHLY_ORDER, PENDING_ORDER_COUNT, PRODUCT_DETAIL_VENDOR, PRODUCT_VERIFICATION_DATA, RECENT_ORDERS, TOP_PRODUCTS, TOP_VARIANTS, VENDORREVENUE, VENDORRQSFORM, VENDORSEARCH } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const graph_order_status = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.graph_order_status(formData);
    return data;
  } catch (error) {
    dispatch({ type: MONTHLY_ORDER, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const graph_top_products = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.graph_top_products(formData);
    return data;
  } catch (error) {
    dispatch({ type: TOP_PRODUCTS, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const graph_top_variants = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.graph_top_variants(formData);
    return data;
  } catch (error) {
    dispatch({ type: TOP_VARIANTS, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const graph_recent_orders = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.graph_recent_orders(formData);
    return data;
  } catch (error) {
    dispatch({ type: RECENT_ORDERS, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const graph_last_twelve_months_performance = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.graph_last_twelve_months_performance(formData);
    return data;
  } catch (error) {
    dispatch({ type: LAST_TWELVE_MONTHS_PERFORMANCE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const graph_product_verification_data = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.graph_product_verification_data(formData);
    return data;
  } catch (error) {
    dispatch({ type: PRODUCT_VERIFICATION_DATA, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_revenue =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.vendor_revenue(formData);
      dispatch({ type: VENDORREVENUE, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };