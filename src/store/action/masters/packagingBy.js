import { MESSAGE } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const packaging_by_create = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.packaging_by_create(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const packaging_by_update = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.packaging_by_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const all_packaging_by_list = (formData, navigate) => async (dispatch) => {
  try {
    const data = await api.all_packaging_by_list(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};