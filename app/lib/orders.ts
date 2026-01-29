interface Order {
    cancelledAt: string;
    fulfillmentStatus: string;
    financialStatus: string;
}

export const getOrderStatus = (order: Order) => {
    if (order.cancelledAt) return 'Cancelled';
  
    if (order.fulfillmentStatus === 'FULFILLED') {
      return 'Delivered';
    }
  
    if (
      order.fulfillmentStatus === 'PARTIALLY_FULFILLED' ||
      order.fulfillmentStatus === 'IN_PROGRESS'
    ) {
      return 'Shipped';
    }
  
    if (order.financialStatus === 'PAID') {
      return 'Processing';
    }
  
    return 'Pending';
  }
  