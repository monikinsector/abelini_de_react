import React from 'react';
import { Link, useLoaderData } from 'react-router';
import { formatCurrency } from '~/lib/currency';
import type { loader } from '~/routes/($locale).account.orders.$id';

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
  const {orderDetails, id} = useLoaderData<typeof loader>();

  return (
    <section className="container mx-auto max-w-5xl px-5 my-8">
      {/* Order Details Header */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Order Details</h2>
        
        {/* Order Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-100 p-4 border border-gray-300 mb-6">
          <div>
            <p className="mb-2">
              <span className="font-semibold">Order ID:</span> {id}
            </p>
            <p>
              <span className="font-semibold">Date Added:</span> {new Date(orderDetails.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="mb-2">
              <span className="font-semibold">Payment Method:</span> {orderDetails.transactions[0].type}
            </p>
            <p>
              <span className="font-semibold">Shipping Method:</span> 2 to 4 Working Weeks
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
              <p>{orderDetails.billingAddress.firstName + " " + orderDetails.billingAddress.lastName}</p>
              <p>{orderDetails.billingAddress.address1}</p>
              <p>{orderDetails.billingAddress.address2}</p>
              <p>{orderDetails.billingAddress.city},</p>
              <p>{orderDetails.billingAddress.zip}</p>
              <p>{orderDetails.billingAddress.country}</p>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="border border-gray-300">
            <div className="bg-gray-100 p-3 border-b border-gray-300">
              <h3 className="font-semibold">Shipping Address</h3>
            </div>
            <div className="p-4">
              <p>{orderDetails.shippingAddress.firstName + " " + orderDetails.shippingAddress.lastName}</p>
              <p>{orderDetails.shippingAddress.address1}</p>
              <p>{orderDetails.shippingAddress.address2}</p>
              <p>{orderDetails.shippingAddress.city},</p>
              <p>{orderDetails.shippingAddress.zip}</p>
              <p>{orderDetails.shippingAddress.country}</p>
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
              {orderDetails.lineItems.edges.map((product, index) => {
                const {name, sku, quantity, price, totalPrice} = product.node;
                return (
                  <tr key={index} className="border-t border-gray-300">
                    <td className="py-4 px-4 border-r border-gray-300">
                      <p className="font-medium mb-2">{name}</p>
                      {/* {product.details.map((detail, idx) => (
                        <p key={idx} className="text-sm text-gray-600">
                          · {detail.label}: {detail.value}
                        </p>
                      ))} */}
                    </td>
                    <td className="py-4 px-4 border-r border-gray-300">{sku}</td>
                    <td className="py-4 px-4 text-center border-r border-gray-300">
                      {quantity}
                    </td>
                    <td className="py-4 px-4 border-r border-gray-300">{formatCurrency(price.amount, price.currencyCode)}</td>
                    <td className="py-4 px-4">{formatCurrency(totalPrice.amount, totalPrice.currencyCode)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Order Summary */}
          <div className="border-t border-gray-300">
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">Sub-Total</span>
              <span>{formatCurrency(orderDetails.subtotal.amount, orderDetails.subtotal.currencyCode)}</span>
            </div>
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">GST (10%)</span>
              <span>{formatCurrency(orderDetails.totalTax.amount, orderDetails.totalTax.currencyCode)}</span>
            </div>
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">Shipping</span>
              <span>{formatCurrency(orderDetails.totalShipping.amount, orderDetails.totalShipping.currencyCode)}</span>
            </div>
            <div className="flex justify-between py-3 px-4 border-b border-gray-300">
              <span className="font-semibold">Discounts</span>
              <span>{formatCurrency(orderDetails.totalDiscount?.amount || 0.00, orderDetails.totalDiscount?.currencyCode || "GBP")}</span>
            </div>
            <div className="flex justify-between py-3 px-4 bg-gray-50">
              <span className="font-bold">Total</span>
              <span className="font-bold">{formatCurrency(orderDetails.totalPrice.amount, orderDetails.totalPrice.currencyCode)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className='flex justify-end items-center my-12'>
              <Link to={`/account/orders`} className='btn-black'>Continue</Link>
        </div>
    </section>
  );
}

export default OrderDetails;