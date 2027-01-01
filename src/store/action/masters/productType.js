import { MESSAGE } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const product_type_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_type_create(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const product_type_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.product_type_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const all_product_type_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_product_type_list(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};