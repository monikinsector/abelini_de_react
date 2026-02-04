import { render, screen } from '@testing-library/react';
import Breadcrumb from '~/components/Common/Breadcrumb';

describe('Breadcrumb Component', () => {
    const mockItems = [
        { label: 'Home', href: '/' },
        { label: 'Category', href: '/category' },
        { label: 'Product Name' },
    ];

    it('renders null when items is empty', () => {
        const { container } = render(<Breadcrumb items={[]} />);
        expect(container.firstChild).toBeNull();
    });

    it('renders all breadcrumb items', () => {
        render(<Breadcrumb items={mockItems} />);

        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('Category')).toBeInTheDocument();
        expect(screen.getByText('Product Name')).toBeInTheDocument();
    });

    it('renders links for items with href (except last item by default)', () => {
        render(<Breadcrumb items={mockItems} />);

        const homeLink = screen.getByRole('link', { name: 'Home' });
        const categoryLink = screen.getByRole('link', { name: 'Category' });
        const productSpan = screen.getByText('Product Name');

        expect(homeLink).toHaveAttribute('href', '/');
        expect(categoryLink).toHaveAttribute('href', '/category');
        expect(productSpan.tagName).toBe('SPAN');
        expect(screen.queryByRole('link', { name: 'Product Name' })).not.toBeInTheDocument();
    });

    it('renders the last item as a link if forcePlainLast is false and href is provided', () => {
        const itemsWithLastHref = [
            { label: 'Home', href: '/' },
            { label: 'Product', href: '/product' },
        ];
        render(<Breadcrumb items={itemsWithLastHref} forcePlainLast={false} />);

        const productLink = screen.getByRole('link', { name: 'Product' });
        expect(productLink).toHaveAttribute('href', '/product');
    });

    it('renders the default separator', () => {
        render(<Breadcrumb items={mockItems} />);
        const separators = screen.getAllByText('/');
        expect(separators.length).toBe(2);
    });

    it('renders a custom separator', () => {
        render(<Breadcrumb items={mockItems} separator=">" />);
        const separators = screen.getAllByText('>');
        expect(separators.length).toBe(2);
    });

    it('uses custom renderItem function if provided', () => {
        const renderItem = (item: any, isLast: boolean) => (
            <span data-testid="custom-item">
                {item.label} {isLast ? '(last)' : '(not last)'}
            </span>
        );

        render(<Breadcrumb items={mockItems} renderItem={renderItem} />);

        const customItems = screen.getAllByTestId('custom-item');
        expect(customItems.length).toBe(3);
        expect(customItems[0]).toHaveTextContent('Home (not last)');
        expect(customItems[2]).toHaveTextContent('Product Name (last)');
    });

    it('applies custom class names', () => {
        const { container } = render(
            <Breadcrumb
                items={mockItems}
                className="custom-container"
                listClassName="custom-list"
            />
        );

        expect(container.querySelector('.custom-container')).toBeInTheDocument();
        expect(container.querySelector('.custom-list')).toBeInTheDocument();
    });

    it('handles item onClick', () => {
        const handleClick = jest.fn();
        const itemsWithClick = [
            { label: 'Home', href: '/', onClick: handleClick },
            { label: 'Product' },
        ];

        render(<Breadcrumb items={itemsWithClick} />);

        const homeLink = screen.getByRole('link', { name: 'Home' });
        homeLink.click();

        expect(handleClick).toHaveBeenCalled();
    });
});
