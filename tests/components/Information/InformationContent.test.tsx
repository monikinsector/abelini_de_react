import {render, screen} from '@testing-library/react';
import '@testing-library/jest-dom';
import {InformationContent} from '~/components/Information/InformationContent';

// Mock the Breadcrumb component
jest.mock('~/components/Information/InformationBreadcrumb', () => ({
  __esModule: true,
  default: ({items}: any) => (
    <div data-testid="breadcrumb">{items.map((i: any) => i.label).join(' > ')}</div>
  ),
}));

describe('InformationContent', () => {
  const page = {
    title: 'About Us',
    body: '<p>This is the page body</p>',
  };

  it('renders breadcrumb with correct items', () => {
    render(<InformationContent page={page} />);

    const breadcrumb = screen.getByTestId('breadcrumb');
    expect(breadcrumb).toHaveTextContent('Home > About Us');
  });

  it('renders page body as HTML', () => {
    render(<InformationContent page={page} />);
    expect(screen.getByText('This is the page body')).toBeInTheDocument();
  });
});
