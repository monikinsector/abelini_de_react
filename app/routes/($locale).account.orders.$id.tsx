import ProfileBreadcrumbs from '~/components/Profile/Common/Breadcrumbs';
import OrderDetails from '~/components/Profile/Account/OrderDetails';
import type { Route } from '../+types/root';

export async function loader({context, params}: Route.LoaderArgs) {
  const {id} = params;
  const {customerAccount} = context;
  const order = await customerAccount.query(ORDER_DETAIL_QUERY, {
    variables: {
      orderId: `id:${id}`
    }
  });

  let totalDiscount = {currencyCode: '', amount: 0};

  if(order.data.customer.orders.edges[0].node.discountApplications.edges.length > 0) {
    const orderDiscountEdge = order.data.customer.orders.edges[0].node.discountApplications.edges

    totalDiscount = {
      currencyCode: orderDiscountEdge[0].node.value.currencyCode,
      amount: orderDiscountEdge.reduce((acc: number, curr: {node: {value: {amount: number}}}) => {
        return acc + curr.node.value.amount;
      }, 0)
    }
  }

  if(order.data.customer.orders.edges[0].node.lineItems.edges.length > 0){
    const lineItems = order.data.customer.orders.edges[0].node.lineItems.edges
    for(const lineItem of lineItems){
      const productId = lineItem.node.id.split("/").pop()
      console.log("productId", productId)
      const variantMetal = await context.storefront.query(VARIANT_METAL_QUERY, {
        variables: {
          id: lineItem.node.variantId
        }
      })
      console.log("variantMetal", variantMetal.node)
    }
  }

  return {
    success: true,
    orderDetails: {...order.data.customer.orders.edges[0].node, totalDiscount},
    id: id
  }
}

export default function OrderRoute() {
  return (
   <div>
    <ProfileBreadcrumbs title='Order Information' data={[{label: "HOME", href: "/"}, {label: "ACCOUNT", href: "/account"}, {label: "ORDER HISTORY", href: "/account/orders"}, {label: "ORDER INFORMATION", href: "/account/orders/${id}"}]}/>
    <OrderDetails />
   </div>
  );
}

const ORDER_DETAIL_QUERY = `#graphql
  query Orders($orderId: String!) {
    customer {
      orders(first: 10, query:  $orderId) {
        edges {
          node {
            id
            createdAt
            transactions {
              type
            }
            shippingAddress {
            address1
              address2
              city
              country
              firstName
              lastName
              phoneNumber
              zip
            }
            billingAddress {
              address1
              address2
              city
              country
              firstName
              lastName
              phoneNumber
              zip
            }
            lineItems(first: 50){
              edges{
                node{
                  currentTotalPrice {
                    amount
                    currencyCode
                  }
                  id
                  name
                  variantId
                  price {
                    amount
                    currencyCode
                  }
                  quantity
                  sku
                  title
                  productId
                  totalPrice {
                    amount
                    currencyCode
                  }
                  unitPrice {
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
            discountApplications(first: 10) {
              edges {
                node {
                  allocationMethod
                  value {
                    ... on MoneyV2 {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
            shippingAddress {
              address1
              address2
              city
              company
              country
              firstName
              lastName
              phoneNumber
              zip
              formatted
            }
            totalPrice {
              amount
              currencyCode
            }
            subtotal {
              amount
              currencyCode
            }
            totalShipping {
              amount
              currencyCode
            }
            totalTax {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`

const VARIANT_METAL_QUERY = `#graphql
  query VariantMetal($id: ID!) {
    node(id: $id) {
      ... on ProductVariant {
        id
        metafield(namespace: "custom", key: "metal") {
          type
          reference {
            ... on Metaobject {
              fields {
                key
                value
              }
            }
          }
        }
      }
    }
  }
`;
