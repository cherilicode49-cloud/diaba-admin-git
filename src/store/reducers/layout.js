import * as actionType from "../constants/index";

const layoutReducer = (state = { layoutData: null }, action) => {
  switch (action.type) {
    case actionType.PROFILE:
      return { ...state, user: action.payload };
    case actionType.ROLE:
      return { ...state, role: action.payload };
    case actionType.RIGHT:
      return { ...state, right: action.payload };

    default:
      return state;
  }
};

export default layoutReducer;
