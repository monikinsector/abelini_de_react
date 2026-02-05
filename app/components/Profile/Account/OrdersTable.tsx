import {useEffect, useMemo, useState} from 'react';
import {Link, useFetcher, useLoaderData} from 'react-router';
import { formatCurrency } from '~/lib/currency';
import { getOrderStatus } from '~/lib/orders';
import type { loader } from '~/routes/($locale).account.orders._index';

function OrdersTable() {
  const {orders, pageInfo} = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof loader>();

  const [allOrders, setAllOrders] = useState(orders ?? []);
  const [pagination, setPagination] = useState(pageInfo);

  useEffect(() => {
    setAllOrders(orders ?? []);
    setPagination(pageInfo);
  }, [orders, pageInfo]);

  useEffect(() => {
    const data = fetcher.data;
    if (!data || !data.orders) return;

    setAllOrders((prev: typeof allOrders | undefined) => [...(prev ?? []), ...data.orders]);
    setPagination(data.pageInfo);
  }, [fetcher.data]);

  const ordersData = useMemo(() => allOrders ?? [], [allOrders]);
  const hasMore = pagination?.hasNextPage;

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
              {ordersData.length === 0 ?
                <tr
                className={`transition-colors bg-white}`}
                >
                    <td className="py-3 px-4 text-gray-800 border border-gray-300 text-center" colSpan={7}>No orders found</td>
                </tr>
              :
              ordersData.map((order: {node: any}, index: number) => {
                const {displayName} = order.node.customer;
                const {amount, currencyCode} = order.node.totalPrice;

                const totalQuantity = order.node.lineItems.nodes.reduce(
                  (acc: number, item: {quantity: number}) => acc + item.quantity,
                  0,
                );
                const {number, id, createdAt} = order.node;

                const splittedId = id.split('/');
                const orderId = splittedId[splittedId.length - 1];
                const tdClass = "py-3 text-p-14 px-4 text-gray-800 border border-gray-300";
                return (
                  <tr
                    key={number}
                    className={`transition-colors hover:bg-gray-200 ${index % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
                  >
                    <td className={tdClass}>##{number}</td>
                    <td className={`${tdClass}`}>{displayName}</td>
                    <td className={`${tdClass} text-center`}>{totalQuantity}</td>
                    <td className={`${tdClass}`}>{getOrderStatus(order.node)}</td>
                    <td className={`${tdClass}`}>{formatCurrency(amount, currencyCode)}</td>
                    <td className={`${tdClass}`}>{new Date(createdAt).toLocaleDateString()}</td>
                    <td className={`${tdClass} text-right`}>
                      <Link
                        to={`/account/orders/${orderId}`}
                        className="inline-block bg-black text-white px-6 py-2 rounded-full font-medium hover:bg-gray-800 transition-colors"
                      >
                        View Order
                      </Link>
                    </td>
                  </tr>
                  // <pre>{JSON.stringify(order, null, 2)}</pre>
                )
              })}
            </tbody>
          </table>
        </div>

        

        {hasMore && (
          <div className="flex justify-center items-center mt-12">
            <button
              type="button"
              className="btn-white"
              disabled={fetcher.state === 'loading'}
              onClick={() => {
                if (pagination?.endCursor) {
                  fetcher.load(`?cursor=${encodeURIComponent(pagination.endCursor)}`);
                }
              }}
            >
              {fetcher.state === 'loading' ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}

        <div className='flex justify-end items-center mt-12'>
          <Link to="/account" className='btn-black'>Continue</Link>
        </div>
    </section>
  );
}

export default OrdersTable;