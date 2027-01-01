import {
  ORDER_DELETE,
  ORDER_DETAIL,
  ORDER_LIST,
  ORDER_STATUS,
  VARIANT_ORDER_STATUS,
  VARIANT_VENDOR_ASSIGN,
  VARIANT_VENDOR_LIST,
} from "../constants/index.js";
import * as api from "../api/index.js";

export const all_order_list_admin =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.all_order_list_admin(formData);
      dispatch({ type: ORDER_LIST, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
export const order_detail_admin = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.order_detail_admin(formData);
    dispatch({ type: ORDER_DETAIL, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const variant_vendor_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.variant_vendor_list(formData);
    dispatch({ type: VARIANT_VENDOR_LIST, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_order_assign = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_order_assign(formData);
    dispatch({ type: VARIANT_VENDOR_ASSIGN, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const warehouse_order_assign = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.warehouse_order_assign(formData);
    dispatch({ type: VARIANT_VENDOR_ASSIGN, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const variant_order_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.variant_order_status_update(formData);
    dispatch({ type: VARIANT_ORDER_STATUS, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const order_delete_admin = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.order_delete_admin(formData);
    dispatch({ type: ORDER_DELETE, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const vendor_variant_order_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.vendor_variant_order_status_update(formData);
    dispatch({ type: VARIANT_ORDER_STATUS, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const order_status_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.order_status_update(formData);
    dispatch({ type: ORDER_STATUS, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const container_added_in_order = (formData) => async (dispatch) => {
  try {
    const data = await api.container_added_in_order(formData);
    return data;
  } catch (error) {
    return error?.response?.data;
  }
};

export const container_status_view = (formData) => async (dispatch) => {
  try {
    const data = await api.container_status_view(formData);
    return data;
  } catch (error) {
    return error?.response?.data;
  }
};

export const container_request_status_update = (formData) => async (dispatch) => {
  try {
    const data = await api.container_request_status_update(formData);
    return data;
  } catch (error) {
    return error?.response?.data;
  }
};

export const all_container_request_list = (formData) => async (dispatch) => {
  try {
    const data = await api.all_container_request_list(formData);
    return data;
  } catch (error) {
    return error?.response?.data;
  }
};
