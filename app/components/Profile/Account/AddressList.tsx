import { useState } from "react"
import { Link, useLoaderData } from "react-router"
import DeleteConfirmModal from "~/components/Profile/Common/DeleteConfirmModal"

export type AddressListLoaderData = {
  id: string;
  firstName: string;
  lastName: string;
  address1: string | null;
  address2: string | null;
  city: string | null;
  province: string | null;
  country: string;
  zip: string | null;
}

function AddressListComponent() {
  const {addresses, defaultAddress} = useLoaderData<{addresses: {node: AddressListLoaderData}[], defaultAddress: {node: AddressListLoaderData | null}}>();
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; addressId: string | null }>({ open: false, addressId: null });

  const openDeleteModal = (addressId: string) => setDeleteModal({ open: true, addressId });
  const closeDeleteModal = () => setDeleteModal({ open: false, addressId: null });

  const formatAddress = (address: AddressListLoaderData) => {
    const parts: (string | null)[] = [
      `${address.firstName} ${address.lastName}`,
      address.address1,
      address.address2,
    ];
    
    // Combine city and zip if both exist, otherwise show separately
    if (address.city) {
      parts.push(`${address.city},`);
    }
    
    if (address.zip) {
      parts.push(address.zip);
    }
    
    if (address.country) {
      parts.push(address.country);
    }
    
    return parts.filter(Boolean) as string[];
  };

  // Combine all addresses: default address first, then other addresses
  const allAddresses = [];
  if (defaultAddress?.node) {
    allAddresses.push({node: defaultAddress.node, isDefault: true});
  }
  if (addresses) {
    addresses.forEach(({node}) => {
      // Only add if it's not the default address (to avoid duplicates)
      if (!defaultAddress?.node || node.id !== defaultAddress.node.id) {
        allAddresses.push({node, isDefault: false});
      }
    });
  }

  return (
    <section className='mt-5 container max-w-3xl mx-auto mb-8'>
        <h2 className="text-[1.5rem] font-medium">Address Book Entries</h2>
        
        {allAddresses.length > 0 ? (
          <div className="border border-gray-200 my-3">
            {allAddresses.map(({node: address, isDefault}) => (
              <div 
                key={address.id} 
                className="border-b border-gray-200 last:border-b-0 p-4 flex items-center justify-between"
              >
                {/* Address Information Column */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {isDefault && (
                      <span className="bg-[#f60] text-white text-xs font-semibold px-3 py-1 rounded-full">
                        Default Address
                      </span>
                    )}
                  </div>
                  {/* {JSON.stringify(address)} */}
                  {formatAddress(address).map((line, index) => (
                    <div key={`${address.id}-${index}`} className="text-sm leading-relaxed">
                      {line}
                    </div>
                  ))}
                </div>

                {/* Actions Column */}
                <div className="flex items-center gap-3 ml-6">
                  <Link 
                    to={`/account/address-form?id=${encodeURIComponent(address.id)}`}
                    className="btn-black rounded-full px-6 py-2 text-sm"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => openDeleteModal(address.id)}
                    className="btn-white rounded-full px-6 py-2 text-sm border border-black"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-gray-200 my-3">
            <p className="text-center text-p-14 p-2">No addresses found.</p>
          </div>
        )}

        <div className="my-12 flex justify-between items-center">
            <Link to="/account" className="btn-black">Back</Link>
            <Link to="/account/address-form" className="btn-white">New Address</Link>
        </div>

        {deleteModal.addressId && (
          <DeleteConfirmModal
            isOpen={deleteModal.open}
            onClose={closeDeleteModal}
            title="Do you want to remove this address?"
            action="/account/address-list"
            method="DELETE"
            fields={{ addressId: deleteModal.addressId }}
            confirmLabel="YES"
            cancelLabel="NO"
            loadingLabel="Removing..."
          />
        )}
    </section>
  )
}

export default AddressListComponent