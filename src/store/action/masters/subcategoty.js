import { MESSAGE, SUBCATEGORY } from "../../constants/index.js";
import * as api from "../../api/index.js";

export const sub_category_create = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.sub_category_create(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const subcategory_update = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.subcategory_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};
export const subcategory_status_update = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.subcategory_status_update(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const subcategory_delete = (formData, navigate) => async (dispatch) => {
  try {
    console.log("chech1452");
    const data = await api.subcategory_delete(formData);
    return data;
  } catch (error) {
    dispatch({ type: MESSAGE, payload: error?.response?.data });
    return error?.response?.data;
  }
};

export const all_sub_category_list =
  (formData, navigate) => async (dispatch) => {
    try {
      console.log("chech1452");
      const data = await api.all_sub_category_list(formData);
         dispatch({ type: SUBCATEGORY, payload: data?.data });
      return data;
    } catch (error) {
      dispatch({ type: MESSAGE, payload: error?.response?.data });
      return error?.response?.data;
    }
  };
