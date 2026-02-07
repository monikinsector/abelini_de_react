import * as React from 'react';
import {Pagination} from '@shopify/hydrogen';
import { textBlog } from './Data/blog.data';

/**
 * <BlogPaginatedResourceSection > is a component that encapsulate how the previous and next behaviors throughout your application.
 */
export function BlogPaginatedResourceSection<NodesType>({
  connection,
  children,
  resourcesClassName = 'grid lg:gap-6 lg:grid-cols-3',
}: {
  connection: React.ComponentProps<typeof Pagination<NodesType>>['connection'];
  children: React.FunctionComponent<{node: NodesType; index: number}>;
  resourcesClassName?: string;
}) {
  return (
    <Pagination connection={connection}>
      {({nodes, isLoading, PreviousLink, NextLink}) => {
        return (
          <>
            {/* Pagination TOP — outside grid */}
            <div className="flex justify-center mt-3 lg:mt-5 mb-5">
              <PreviousLink className="btn-black">
                {isLoading ? textBlog.loading : textBlog.load_previous}
              </PreviousLink>
            </div>

            {/* Grid ONLY for resources */}
            <div className={resourcesClassName}>
              {nodes.map((node, index) =>
                children({node, index}),
              )}
            </div>

            {/* Pagination BOTTOM — outside grid */}
            <div className="flex justify-center lg:mt-5 mb-5">
              <NextLink className="btn-black">
                {isLoading ? textBlog.loading : textBlog.load_more}
              </NextLink>
            </div>
          </>
        );
      }}
    </Pagination>
  );
}