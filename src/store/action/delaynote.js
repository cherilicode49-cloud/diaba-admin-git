import { DELAY_NOTE_LIST, MESSAGE, VENDOR_LIST_WITH_DELAY_NOTE } from "../constants/index.js";
import * as api from "../api/index.js";

export const delay_note_create = (formData, navigate) => async (dispatch) => {
    try {
        const data = await api.delay_note_create(formData);
        dispatch({ type: MESSAGE, payload: data?.data });
        return data;
    } catch (error) {
        dispatch({ type: MESSAGE, payload: error?.response?.data });
        return error?.response?.data;
    }
};

export const delay_note_list = (formData, navigate) => async (dispatch) => {
    try {
        const data = await api.delay_note_list(formData);
        dispatch({ type: DELAY_NOTE_LIST, payload: data?.data });
        return data;
    } catch (error) {
        dispatch({ type: MESSAGE, payload: error?.response?.data });
        return error?.response?.data;
    }
};

export const vendor_list_with_delay_note = (formData, navigate) => async (dispatch) => {
    try {
        const data = await api.vendor_list_with_delay_note(formData);
        dispatch({ type: VENDOR_LIST_WITH_DELAY_NOTE, payload: data?.data });
        return data;
    } catch (error) {
        dispatch({ type: MESSAGE, payload: error?.response?.data });
        return error?.response?.data;
    }
};

export const delay_note_update = (formData, navigate) => async (dispatch) => {
    try {
        const data = await api.delay_note_update(formData);
        dispatch({ type: MESSAGE, payload: data?.data });
        return data;
    } catch (error) {
        dispatch({ type: MESSAGE, payload: error?.response?.data });
        return error?.response?.data;
    }
};

export const delay_note_status_update = (formData, navigate) => async (dispatch) => {
    try {
        const data = await api.delay_note_status_update(formData);
        dispatch({ type: MESSAGE, payload: data?.data });
        return data;
    } catch (error) {
        dispatch({ type: MESSAGE, payload: error?.response?.data });
        return error?.response?.data;
    }
};
