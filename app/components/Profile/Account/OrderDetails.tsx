import React from 'react';

// Dummy order data - replace with actual data from props/loader
const dummyOrderData = {
  orderId: '#1033',
  dateAdded: '03/10/2025',
  paymentMethod: 'CASH_ON_DELIVERY',
  shippingMethod: '1-2 Working Weeks',
  paymentAddress: {
    name: 'Darshan Mundra',
    street: 'Testing Street',
    city: 'Jodhpur',
    postalCode: '342001',
    country: 'India',
  },
  shippingAddress: {
    name: 'Darshan Mundra',
    street: 'Testing Street',
    city: 'Jodhpur',
    postalCode: '342001',
    country: 'India',
  },
  products: [
    {
      name: 'Sample Product - Earring/Metal/Shape/Carat/Backing',
      model: 'ERN00021',
      quantity: 1,
      price: 52.0,
      details: [
        { label: 'Metal', value: 'Rose' },
        { label: 'Backing', value: 'Alpha' },
        { label: 'Shape', value: 'Round' },
        { label: 'Carat', value: '2.50' },
      ],
    },
  ],
  subtotal: 47.27,
  gst: 4.73,
  shipping: 0.0,
  discounts: 0.0,
  total: 52.0,
};

function OrderDetails() {
  const order = dummyOrderData;

  return (
    <section className="container mx-auto max-w-5xl px-5 my-8">
      {/* Order Details Header */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Order Details</h2>
        
        {/* Order Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-100 p-4 border border-gray-300 mb-6">
          <div>
            <p className="mb-2">
              <span className="font-semibold">Order ID:</span> {order.orderId}
            </p>
            <p>
              <span className="font-semibold">Date Added:</span> {order.dateAdded}
            </p>
          </div>
          <div>
            <p className="mb-2">
              <span className="font-semibold">Payment Method:</span> {order.paymentMethod}
            </p>
            <p>
              <span className="font-semibold">Shipping Method:</span> {order.shippingMethod}
            </p>
          </div>
        </div>

        {/* Addresses Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Payment Address */}
          <div className="border border-gray-300">
            <div className="bg-gray-100 p-3 border-b border-gray-300">
              <h3 className="font-semibold">Payment Address</h3>
            </div>
            <div className="p-4">
              <p>{order.paymentAddress.name}</p>
              <p>{order.paymentAddress.street}</p>
              <p>{order.paymentAddress.city},</p>
              <p>{order.paymentAddress.postalCode}</p>
              <p>{order.paymentAddress.country}</p>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="border border-gray-300">
            <div className="bg-gray-100 p-3 border-b border-gray-300">
              <h3 className="font-semibold">Shipping Address</h3>
            </div>
            <div className="p-4">
              <p>{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city},</p>
              <p>{order.shippingAddress.postalCode}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="overflow-x-auto border border-gray-300 mb-6">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 border-r border-gray-300">
                  Product Name
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700 border-r border-gray-300">
                  Model
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700 border-r border-gray-300">
                  Quantity
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700 border-r border-gray-300">
                  Price
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.products.map((product, index) => (
                <tr key={index} className="border-t border-gray-300">
                  <td className="py-4 px-4 border-r border-gray-300">
                    <p className="font-medium mb-2">{product.name}</p>
                    {product.details.map((detail, idx) => (
                      <p key={idx} className="text-sm text-gray-600">
                        · {detail.label}: {detail.value}
                      </p>
                    ))}
                  </td>
                  <td className="py-4 px-4 border-r border-gray-300">{product.model}</td>
                  <td className="py-4 px-4 text-center border-r border-gray-300">
                    {product.quantity}
                  </td>
                  <td className="py-4 px-4 border-r border-gray-300">${product.price.toFixed(1)}</td>
                  <td className="py-4 px-4">${(product.price * product.quantity).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Order Summary */}
          <div className="border-t border-gray-300">
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">Sub-Total</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">GST (10%)</span>
              <span>${order.gst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">Shipping ({order.shippingMethod})</span>
              <span>${order.shipping.toFixed(1)}</span>
            </div>
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">Discounts</span>
              <span>${order.discounts.toFixed(1)}</span>
            </div>
            <div className="flex justify-between py-3 px-4 bg-gray-50">
              <span className="font-bold">Total</span>
              <span className="font-bold">$ {order.total.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className='flex justify-end items-center my-12'>
              <button className='btn-black'>Continue</button>
        </div>
    </section>
  );
}

export default OrderDetails;