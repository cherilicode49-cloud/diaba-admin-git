import * as actionType from "../../constants/index";

const vendorPanelReducer = (state = { vendorData: null }, action) => {
  switch (action.type) {
    case actionType.VENDORRQSFORM:
      return { ...state, vendor_rqs_form: action.payload };
    case actionType.PENDING_ORDER_COUNT:
      return { ...state, pending_order_count: action.payload };
    default:
      return state;
  }
};

export default vendorPanelReducer;
