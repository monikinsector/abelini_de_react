# Blog short URL – plan (with 4 known categories)

## Goal

- **Current:** `/blog/jewellery-inspirations/what-jewellery-metal-suits-my-skin-tone`
- **Target:** `/blog/what-jewellery-metal-suits-my-skin-tone`

Category pages like `/blog/jewellery-inspirations` must keep working.

---

## Slug handling: condition on 4 known blog handles

With **only 4 blog categories**, we can resolve the slug with a simple condition:

1. **Define the 4 blog handles** in one place (e.g. config or constant):
   - e.g. `BLOG_HANDLES = ['jewellery-inspirations', 'engagement-rings', 'care-guides', 'news']`  
   - (Replace with your actual 4 handles.)

2. **In the `/blog/:slug` loader:**
   - **If `slug` is in `BLOG_HANDLES`** → treat as **blog category**:
     - Query `blog(handle: slug)` + articles (same as current blog index).
     - Return `{ type: 'blog', blogs, selectedBlog, articles }`.
   - **Else** → treat as **article handle**:
     - Query **only those 4 blogs** in parallel: for each handle in `BLOG_HANDLES`, call `blog(handle).articleByHandle(handle: slug)`.
     - First non-null article wins; return `{ type: 'article', article, blogs, blogHandle }`.
     - If all 4 return null → 404.

This gives:

- **Predictable cost:** Category = 1 query. Article = 4 parallel queries (no “all blogs” query).
- **No ambiguity:** Slug is either one of the 4 category handles or an article handle.
- **Easy to change:** Add/remove a category by editing the list.

---

## Implementation outline

| Item | Action |
|------|--------|
| **Constant** | Add `KNOWN_BLOG_HANDLES` (array of 4 handles) in the route or a small shared config. |
| **New route** | Add `($locale).blog.$slug.tsx`: loader checks `slug in KNOWN_BLOG_HANDLES` → blog category, else → article (query only those 4 blogs). One component branches on `type`. |
| **Old article route** | Keep `($locale).blog.$blogHandle.$articleHandle.tsx` only to redirect to `/blog/:articleHandle`. |
| **Old blog index route** | Remove `($locale).blog.$blogHandle._index.tsx`; behaviour lives in `blog.$slug.tsx` when slug is in the 4 handles. |
| **Links** | Update `ArticleItem.tsx` to link to `/blog/${article.handle}`. |

---

## Where to put the 4 handles

- **Option A (recommended):** Constant in the same file as the loader, e.g. at the top of `blog.$slug.tsx`:
  ```ts
  const KNOWN_BLOG_HANDLES = ['jewellery-inspirations', 'engagement-rings', 'care-guides', 'news'] as const;
  ```
- **Option B:** In a small config module (e.g. `app/lib/blog.config.ts`) if you want to reuse or change it from one place across the app.

You can later replace the hardcoded list with env or CMS if needed.
