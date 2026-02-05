import { Link, useFetcher, useLoaderData, useNavigate } from "react-router"
import { useRef, useEffect } from "react"
import { cn } from "~/lib/utils"
import { adddressFormInputData } from "./Data/address.data"
import type { loader } from "~/routes/($locale).account.address-form";

function NewAccountForm() {
  const {addressDetail} = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  const navigate = useNavigate();
  const zoneCodeRef = useRef<HTMLInputElement>(null);
  const stateSelectRef = useRef<HTMLSelectElement>(null);

  const actionData = fetcher.data as { success?: boolean; error?: string; userErrors?: { field?: string[]; message: string }[] } | undefined;
  const hasError = actionData?.success === false && (actionData?.error || (actionData?.userErrors?.length ?? 0) > 0);

  useEffect(() => {
    if (fetcher.data && (fetcher.data as { success?: boolean }).success === true) {
      navigate("/account/address-list");
    }
  }, [fetcher.data, navigate]);

  // Map form field names to match action expectations
  const getFieldName = (name: string) => {
    if (name === 'phone') return 'phoneNumber';
    if (name === 'country') return 'territoryCode';
    return name;
  };

  // Sync zoneCode with state value
  useEffect(() => {
    const stateSelect = stateSelectRef.current;
    const zoneCodeInput = zoneCodeRef.current;
    
    if (stateSelect && zoneCodeInput) {
      const updateZoneCode = () => {
        zoneCodeInput.value = stateSelect.value;
      };
      
      stateSelect.addEventListener('change', updateZoneCode);
      updateZoneCode(); // Set initial value
      
      return () => {
        stateSelect.removeEventListener('change', updateZoneCode);
      };
    }
  }, []);

  return (
    <fetcher.Form
      method="post"
      action="/account/address-form"
      className="container mx-auto max-w-5xl my-6 px-5"
    >
        {addressDetail?.id && (
          <input type="hidden" name="addressId" value={addressDetail.id} />
        )}
        <h3 className="uppercase text-[1.5rem]">Add Address</h3>
        <div className="mx-auto w-[40px] h-[2px] bg-tertiary my-3"/>

        {hasError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800" role="alert">
            {actionData?.userErrors && actionData.userErrors.length > 1 ? (
              <ul className="list-inside list-disc text-sm">
                {actionData.userErrors.map((err, i) => (
                  <li key={i}>{err.message}</li>
                ))}
              </ul>
            ) : (
              actionData?.error && <p className="font-medium">{actionData.error}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {adddressFormInputData.map((input, index) => {
                const fieldName = getFieldName(input.name);
                return (
                    <div 
                        key={index}
                        className={cn(
                            "flex flex-col gap-2 mb-3",
                            input.colSpan === 1 ? "col-span-2 md:col-span-1" : "col-span-2"
                        )}
                    >
                        <label htmlFor={input.name}>{input.label} {input.required ? <sup className="text-red-500">*</sup> : ''}</label>
                        {input.type === 'select' ? (
                            <select 
                                className="form-input" 
                                id={input.name} 
                                name={fieldName} 
                                required={input.required}
                                defaultValue={addressDetail?.[fieldName]}
                                ref={input.name === 'state' ? stateSelectRef : undefined}
                            >
                                {input.options?.map((option) => (
                                    <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                            </select>
                        ) : (
                        <input 
                            className="form-input" 
                            type={input.type} 
                            id={input.name} 
                            name={fieldName}
                            defaultValue={addressDetail?.[fieldName]}
                            required={input.required}
                        />
                        )}
                    </div>
                )
            })}
        
            {/* Add zoneCode field - synced with state value */}
            <input type="hidden" name="zoneCode" id="zoneCode" ref={zoneCodeRef} />

            <div className="flex flex-col gap-2 mb-3 col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    id="defaultAddress"
                    name="defaultAddress"
                    value="on"
                    defaultChecked={addressDetail?.isDefault}
                    className="w-4 h-4 cursor-pointer"
                  />
                  <span>Set as Default Address</span>
                </label>
            </div>

        </div>
        <div className="mt-10 flex gap-2 justify-between flex-wrap">
            <Link to={"/account/address-list"} type="button" className="btn-black">Back</Link>
            <button 
                type="submit" 
                className="btn-white"
                disabled={fetcher.state === 'submitting'}
            >
                {fetcher.state === 'submitting' ? 'Saving...' : 'Continue'}
            </button>
        </div>
    </fetcher.Form>
  )
}

export default NewAccountForm