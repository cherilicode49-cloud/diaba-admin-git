import { MESSAGE, CATEGORY } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const category_create = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.category_create(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const category_update = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.category_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const category_status_update = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.category_status_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const category_delete = (formData, navigate) => async (dispatch) => {
  try {
    // console.log("chech1452");
    const data = await api.category_delete(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const all_category_list = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.all_category_list(formData);
      dispatch({ type: CATEGORY, payload: data?.data });
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};