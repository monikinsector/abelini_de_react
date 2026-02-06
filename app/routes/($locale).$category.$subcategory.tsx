import Breadcrumb from '~/components/Common/Breadcrumb';
import Hero from '~/components/Category/Hero';
import AbeliniFeatures from '~/components/Category/AbeliniFeatures';
import ProductsArea from '~/components/Category/ProductsArea';
import RingCategory from '~/components/Category/RingCategory';
import { ringCategories } from '~/components/Category/Data/category.data';
import { breadcrumbs } from '~/components/Category/Data/category.data';
import type { Route } from '../+types/root';


export async function loader({params}: Route.LoaderArgs) {
  const {category, subcategory} = params;

  console.log("This is the category", category)
  console.log("This is the subcategory", subcategory)

  // const response = await fetch(`https://design.abelini.com.au/swagger/documentation/api.php`, {
  const response = await fetch(`https://design.abelini.com.au/swagger/api/get_collection_id.php`, {
    method: "POST",
    body: JSON.stringify({
      handle: "gb",
      filter_url: `${category}/${subcategory}`
    }),
    headers: {
      "Authorization": `Bearer ${"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOjE3NTY4MDc4MTQsImlzcyI6Imh0dHBzOi8vd3d3LmFiZWxhbmUuY29tLyJ9.AbXweQhw3NbgAdJvedtubx8PM8ABEgybZfaZ6k_qZLA"}`,
    }
  })
  const data = await response.json();

  console.log("Data for the collection ID", data.data.shopify_id)

  console.log("category", category)
  console.log("subcategory", subcategory)
  return {}
}

const CategoryPage = () => {
  return (
    <section className='bg-[#fcfcfc]'>
        
        <Breadcrumb items={breadcrumbs} />
        <Hero title='Solitaire Engagement Ringssss' length={146} description="sssSolitaire engagement rings are the epitome of timeless elegance. At Abelini, we believe this classic style should be as unique as your commitment. Our complimentary design service and in-house craftsmanship ensure your solitaire ring is a bespoke masterpiece of exceptional quality, all without the inflated markups you'd find on the high street."/>
        <AbeliniFeatures />
        <RingCategory categories={ringCategories} />
        <ProductsArea />
    </section>
  );
};

export default CategoryPage;
