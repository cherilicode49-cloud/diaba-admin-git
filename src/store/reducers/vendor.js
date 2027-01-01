import * as actionType from "../constants/index";

const vendorReducer = (state = { productData: null }, action) => {
  switch (action.type) {
    case actionType.ADMINRQSFORM:
      return { ...state, vendor_rqs_form: action.payload };
    case actionType.VENDORLIST:
      return { ...state, vendor_list: action.payload };
    case actionType.VENDORNAME:
      return { ...state, vendor_name : action.payload };
    default:
      return state;
  }
};

export default vendorReducer;
