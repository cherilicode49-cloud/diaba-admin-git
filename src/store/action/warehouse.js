import { MESSAGE, WAREHOUSE_LIST } from "../constants/index.js";
import * as api from "../api/index.js";

export const warehouse_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.warehouse_create(formData);
    dispatch({ type: MESSAGE, payload: data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const warehouse_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.warehouse_update(formData);
    dispatch({ type: MESSAGE, payload: data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const warehouse_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.warehouse_list(formData);
    dispatch({ type: WAREHOUSE_LIST, payload: data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const warehouse_status_update =
  (formData, navigate) => async (dispatch) => {
    try {
      const data = await api.warehouse_status_update(formData);
      dispatch({ type: MESSAGE, payload: data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
