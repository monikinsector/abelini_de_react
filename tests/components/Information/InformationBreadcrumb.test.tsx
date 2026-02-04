import {render, screen} from '@testing-library/react';
import '@testing-library/jest-dom';
import BlogBreadcrumb, {BreadcrumbItem} from '~/components/Blog/BlogBreadcrumb';

describe('BlogBreadcrumb', () => {
  const items: BreadcrumbItem[] = [
    {label: 'Home', href: '/'},
    {label: 'Blog', href: '/blog'},
    {label: 'Article'},
  ];

  it('returns null when items array is empty', () => {
    const {container} = render(<BlogBreadcrumb items={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders breadcrumb items', () => {
    render(<BlogBreadcrumb items={items} />);

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Blog')).toBeInTheDocument();
    expect(screen.getByText('Article')).toBeInTheDocument();
  });

  it('renders separators between items', () => {
    render(<BlogBreadcrumb items={items} />);

    // Default separator is "/"
    const separators = screen.getAllByText('/');
    expect(separators).toHaveLength(2);
  });

  it('renders last item as plain text by default', () => {
    render(<BlogBreadcrumb items={items} />);

    const lastItem = screen.getByText('Article');
    expect(lastItem.tagName).toBe('SPAN');
    expect(lastItem).toHaveAttribute('aria-current', 'page');
  });

  it('renders last item as link when forcePlainLast is false', () => {
    render(
      <BlogBreadcrumb
        items={[
          {label: 'Home', href: '/'},
          {label: 'Blog', href: '/blog'},
        ]}
        forcePlainLast={false}
      />
    );

    const lastLink = screen.getByRole('link', {name: 'Blog'});
    expect(lastLink).toHaveAttribute('href', '/blog');
  });

  it('uses custom separator when provided', () => {
    render(
      <BlogBreadcrumb
        items={items}
        separator=">"
      />
    );

    const separators = screen.getAllByText('>');
    expect(separators).toHaveLength(2);
  });

  it('uses custom renderItem when provided', () => {
    render(
      <BlogBreadcrumb
        items={items}
        renderItem={(item, isLast) => (
          <span data-testid={isLast ? 'last-item' : 'item'}>
            {item.label}
          </span>
        )}
      />
    );

    const itemElements = screen.getAllByTestId('item');
    expect(itemElements).toHaveLength(2); // Home & Blog
    expect(screen.getByTestId('last-item')).toHaveTextContent('Article');
  });
});
