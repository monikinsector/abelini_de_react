import { Link } from "react-router"

function AddressListComponent() {
  return (
    <section className='mt-5 container max-w-3xl mx-auto mb-8'>
        <h2 className="text-[1.5rem] font-medium">Address Book Entries</h2>
        <div className="border border-gray-200 my-3">
            <p className="text-center text-p-14 p-2">No addresses found.</p>
        </div>

        <div className="my-12 flex justify-between items-center">

            <button className="btn-black">Back</button>
            <Link to="/account/address-form" className="btn-white">New Address</Link>
        </div>
    </section>
  )
}

export default AddressListComponent