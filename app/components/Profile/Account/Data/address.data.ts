export const adddressFormInputData = [
    {
        label: 'First Name',
        name: 'firstName',
        type: 'text',
        required: true,
        colSpan: 1,
    },
    {
        label: 'Last Name',
        name: 'lastName',
        type: 'text',
        required: true,
        colSpan: 1,
    },
    {
        label: 'Company',
        name: 'company',
        type: 'text',
        required: false,
        colSpan: 1,
    },
    {
        label: 'Phone',
        name: 'phone',
        type: 'text',
        required: false,
        colSpan: 1,
    },
    {
        label: 'Address Line 1',
        name: 'address1',
        type: 'text',
        required: true,
        colSpan: 2,
    },
    {
        label: 'Address Line 2',
        name: 'address2',
        type: 'text',
        required: false,
        colSpan: 2,
    },
    {
        label: 'City',
        name: 'city',
        type: 'text',
        required: true,
        colSpan: 1,
    },
    {
        label: 'State',
        name: 'state',
        type: 'select',
        required: true,
        colSpan: 1,
        options: [
            {
                label: 'Select State',
                value: '',
            },
            {
                label: 'Baden-Württemberg',
                value: 'Baden-Württemberg',
            }
        ]
    },
    {
        label: 'Zip',
        name: 'zip',
        type: 'text',
        required: true,
        colSpan: 1,
    },
    {
        label: 'Country',
        name: 'country',
        type: 'select',
        required: true,
        colSpan: 1,
        options: [
            {
                label: 'Select Country',
                value: '',
            },
            {
                label: 'Germany',
                value: 'DE',
            }
        ]
    },
]