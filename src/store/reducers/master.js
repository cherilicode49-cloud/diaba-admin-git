import * as actionType from "../constants/index";

const masterReducer = (state = { masterData: null }, action) => {
  switch (action.type) {
    case actionType.CATEGORY:
      return { ...state, category: action.payload };
    case actionType.SUBCATEGORY:
      return { ...state, sub_category: action.payload };
    case actionType.SUPERSUBCATEGORY:
      return { ...state, super_sub_category: action.payload };
    default:
      return state;
  }
};

export default masterReducer;
