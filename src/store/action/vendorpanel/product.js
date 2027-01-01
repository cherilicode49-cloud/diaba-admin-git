import { MESSAGE, PENDING_ORDER_COUNT, PRODUCT_DETAIL_VENDOR, VENDORRQSFORM, VENDORSEARCH } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const product_request_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_request_create(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const vendor_product_request_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_product_request_list(formData);
    dispatch({ type: VENDORRQSFORM, payload: data?.data});
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const vendor_search_product = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_search_product(formData);
    dispatch({ type: VENDORSEARCH, payload: data?.data});
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const product_detail_vendor = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_detail_vendor(formData);
    dispatch({ type: PRODUCT_DETAIL_VENDOR, payload: data?.data});
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const pending_order_vendor_count = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.pending_order_vendor_count(formData);
    dispatch({ type: PENDING_ORDER_COUNT, payload: data?.data});
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
