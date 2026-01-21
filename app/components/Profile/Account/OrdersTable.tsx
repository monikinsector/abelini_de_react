import { Link } from 'react-router';

type Order = {
  id: string;
  customer: string;
  productCount: number;
  status: string;
  total: number;
  dateAdded: string;
};

// Dummy data - replace with actual data from loader
const dummyOrders: Order[] = [
  {
    id: '##1033',
    customer: 'Customer',
    productCount: 1,
    status: 'Processing',
    total: 52.0,
    dateAdded: '03/10/2025',
  },
];

function OrdersTable() {
  const orders = dummyOrders; // Replace with actual orders from props/loader

  return (
    <section className="container mx-auto max-w-5xl px-5 my-12">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left py-3 text-p-14 px-4 font-medium text-gray-700 border border-gray-300">Order ID</th>
                <th className="text-left py-3 text-p-14 px-4 font-medium text-gray-700 border border-gray-300">Customer</th>
                <th className="text-left py-3 text-p-14 px-4 font-medium text-gray-700 border border-gray-300">No. of Products</th>
                <th className="text-left py-3 text-p-14 px-4 font-medium text-gray-700 border border-gray-300">Status</th>
                <th className="text-left py-3 text-p-14 px-4 font-medium text-gray-700 border border-gray-300">Total</th>
                <th className="text-left py-3 text-p-14 px-4 font-medium text-gray-700 border border-gray-300">Date Added</th>
                <th className="py-4 px-4 border border-gray-300"></th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ?
                <tr
                className={`transition-colors bg-white}`}
                >
                    <td className="py-3 px-4 text-gray-800 border border-gray-300 text-center" colSpan={7}>No orders found</td>
                </tr>
              :
              orders.map((order, index) => (
                <tr
                  key={order.id}
                  className={`transition-colors hover:bg-gray-200 ${index % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
                >
                  <td className="py-3 text-p-14 px-4 text-gray-800 border border-gray-300">{order.id}</td>
                  <td className="py-3 text-p-14 px-4 text-gray-800 border border-gray-300">{order.customer}</td>
                  <td className="py-3 text-p-14 px-4 text-center text-gray-800 border border-gray-300">{order.productCount}</td>
                  <td className="py-3 text-p-14 px-4 text-gray-800 border border-gray-300">{order.status}</td>
                  <td className="py-3 text-p-14 px-4 text-gray-800 border border-gray-300">$ {order.total.toFixed(1)}</td>
                  <td className="py-3 text-p-14 px-4 text-gray-800 border border-gray-300">{order.dateAdded}</td>
                  <td className="py-3 text-p-14 px-4 text-right border border-gray-300">
                    <Link
                      to={`/account/orders/${order.id.replace('##', '')}`}
                      className="inline-block bg-black text-white px-6 py-2 rounded-full font-medium hover:bg-gray-800 transition-colors"
                    >
                      View Order
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className='flex justify-end items-center mt-12'>
              <button className='btn-black'>Continue</button>
        </div>
    </section>
  );
}

export default OrdersTable;