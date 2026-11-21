export const STAFF_ORDERS_PATH = "/staff/orders";
export const STAFF_ORDERS_HISTORY_PATH = `${STAFF_ORDERS_PATH}/history`;
export const staffOrderPath = (id: number) => `${STAFF_ORDERS_PATH}/${id}`;

export const STAFF_REFRESH_MS = 20000;
export const GUEST_REFRESH_MS = 15000;

export const ORDERS_PAGE_SIZE = 50;
export const MENU_PICKER_SIZE = 200;
