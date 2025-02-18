import axios from "axios";

const BASE_URL = "https://api.upstox.com";

const getApiResponse = async (endpoint, auth, method = "GET", data = {}) => {
  try {
    const response = await axios({
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        Authorization: `Bearer ${auth}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      data: method !== "GET" ? JSON.stringify(data) : null,
    });
    return response.data;
  } catch (error) {
    console.error("API Error:", error.response?.data || error.message);
    return null;
  }
};

export const getOrderBook = async (auth) => getApiResponse("/v2/order/retrieve-all", auth);
export const getTradeBook = async (auth) => getApiResponse("/v2/order/trades/get-trades-for-day", auth);
export const getPositions = async (auth) => getApiResponse("/v2/portfolio/short-term-positions", auth);
export const getHoldings = async (auth) => getApiResponse("/v2/portfolio/long-term-holdings", auth);

// export const placeOrder = async (data, auth) => {
//   try {
//     const response = await axios.post(`${BASE_URL}/v2/order/place`, JSON.stringify(data), {
//       headers: {
//         Authorization: `Bearer ${auth}`,
//         "Content-Type": "application/json",
//         Accept: "application/json",
//       },
//     });
//     return response.data;
//   } catch (error) {
//     console.error("Order Placement Error:", error.response?.data || error.message);
//     return null;
//   }
// };

// export const cancelOrder = async (orderId, auth) => {
//   try {
//     const response = await axios.delete(`${BASE_URL}/v2/order/cancel?order_id=${orderId}`, {
//       headers: {
//         Authorization: `Bearer ${auth}`,
//         "Content-Type": "application/json",
//         Accept: "application/json",
//       },
//     });
//     return response.data;
//   } catch (error) {
//     console.error("Cancel Order Error:", error.response?.data || error.message);
//     return null;
//   }
// };

// export const modifyOrder = async (data, auth) => {
//   try {
//     const response = await axios.put(`${BASE_URL}/v2/order/modify`, JSON.stringify(data), {
//       headers: {
//         Authorization: `Bearer ${auth}`,
//         "Content-Type": "application/json",
//         Accept: "application/json",
//       },
//     });
//     return response.data;
//   } catch (error) {
//     console.error("Modify Order Error:", error.response?.data || error.message);
//     return null;
//   }
// };

// export const cancelAllOrders = async (auth) => {
//   const orderBook = await getOrderBook(auth);
//   if (!orderBook || orderBook.status !== "success") return { canceled: [], failed: [] };

//   const ordersToCancel = orderBook.data?.filter(order => ["open", "trigger pending"].includes(order.status)) || [];
//   const canceledOrders = [];
//   const failedCancellations = [];

//   for (const order of ordersToCancel) {
//     const response = await cancelOrder(order.order_id, auth);
//     if (response?.status === "success") {
//       canceledOrders.push(order.order_id);
//     } else {
//       failedCancellations.push(order.order_id);
//     }
//   }

//   return { canceled: canceledOrders, failed: failedCancellations };
// };
