import { useFetcher } from "react-router";

function NewsletterSubs() {
  const fetcher = useFetcher();

  return (
    <fetcher.Form
      method="post"
      action="/account/newsletter"
      className="container mx-auto max-w-5xl my-12 px-5"
    >
      <h2 className="text-[1rem] font-medium mb-2">
        Subscribe
      </h2>

      <div className="flex items-center gap-8 mb-10">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="subscribe"
            value="true"
            className="w-4 h-4 cursor-pointer"
          />
          <span className="text-[0.95rem]">Yes</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="subscribe"
            value="false"
            defaultChecked
            className="w-4 h-4 cursor-pointer"
          />
          <span className="text-[0.95rem]">No</span>
        </label>
      </div>

      <div className="flex gap-4 justify-between mt-8">
        <button type="button" className="btn-black">
          Back
        </button>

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
