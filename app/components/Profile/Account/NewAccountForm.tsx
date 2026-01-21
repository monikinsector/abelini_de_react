import { cn } from "~/lib/utils"
import { adddressFormInputData } from "./Data/address.data"

function NewAccountForm() {
  return (
    <section className="container mx-auto max-w-5xl my-6 px-5">
        <h3 className="uppercase text-[1.5rem]">Add Address</h3>
        <div className="mx-auto w-[40px] h-[2px] bg-tertiary my-3"/>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {adddressFormInputData.map((input, index) => {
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
                            <select className="form-input" id={input.name} name={input.name}>
                                {input.options?.map((option) => (
                                    <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                            </select>
                        ) : (
                        <input className="form-input" type={input.type} id={input.name} name={input.name} />
                        )}
                    </div>
                )
            })}
        

            <div className="flex flex-col gap-2 mb-3 col-span-2">
                <label htmlFor="notes">Set as Default Address</label>
                <div className="flex items-center gap-8 mt-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="defaultAddressYes"
                      name="defaultAddress"
                      value="yes"
                    />
                    Yes
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="defaultAddressNo"
                      name="defaultAddress"
                      value="no"
                    />
                    No
                  </label>
                </div>
            </div>

        </div>
        <div className="mt-10 flex gap-2 justify-between flex-wrap">
            <button className="btn-black">Back</button>
            <button className="btn-white">Continue</button>
        </div>
    </section>
  )
}

export default NewAccountForm