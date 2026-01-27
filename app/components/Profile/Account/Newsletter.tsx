import { useEffect, useState } from "react";
import { Link, useFetcher, useLoaderData } from "react-router";


function NewsletterSubs() {
  const {marketingState} = useLoaderData<{marketingState: string}>();
  const fetcher = useFetcher();

  const [toastMessage, setToastMessage] = useState<string>("");

  useEffect(() => {
    console.log("fetcher.data", fetcher.data)
    if (fetcher.data?.success) {
      setToastMessage(fetcher.data.message);
    }
  }, [fetcher.data]);
  

  return (
    <fetcher.Form
      method="post"
      action="/account/newsletter"
      className="container mx-auto max-w-5xl my-12 px-5"
    >
      {/* For the toast on successful subscription/unsubscription */}
      {toastMessage && <div className="toast-success">{toastMessage}</div>}
      <h2 className="text-[1.25rem] font-medium mb-2">
        Subscribe
      </h2>

      <div className="flex items-center gap-8 mb-10">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="subscribe"
            value="true"
            defaultChecked={marketingState === 'SUBSCRIBED'}
            className="w-4 h-4 cursor-pointer"
          />
          <span className="text-[0.95rem]">Yes</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="subscribe"
            value="false"
            className="w-4 h-4 cursor-pointer"
            defaultChecked={marketingState === 'UNSUBSCRIBED'}
          />
          <span className="text-[0.95rem]">No</span>
        </label>
      </div>

      <div className="flex gap-4 justify-between mt-8">
        <Link to="/account" className="btn-black">
          Back
        </Link>

        <button
          type="submit"
          className="btn-white"
          disabled={fetcher.state === 'submitting'}
        >
          {fetcher.state === 'submitting'
            ? 'Saving...'
            : 'Continue'}
        </button>
      </div>
    </fetcher.Form>
  );
}

export default NewsletterSubs;
