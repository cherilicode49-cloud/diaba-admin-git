import * as actionType from "../constants/index";

const customerReducer = (state = { customerData: null }, action) => {
  switch (action.type) {
    case actionType.CUSTOMER:
      return { ...state, customer_list: action.payload };
    default:
      return state;
  }
};

export default customerReducer;
