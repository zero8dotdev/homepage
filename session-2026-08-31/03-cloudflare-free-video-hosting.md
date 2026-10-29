# "Free video hosting on Cloudflare" — how it actually works

Prompted by a Twitter claim someone made about hosting videos on Cloudflare for free.
Verified via web search — the claim is real and well-known; a Cloudflare community thread
references someone claiming 15TB of 4K video served in a month for $2.18.

## The mechanism

Cloudflare **R2** (S3-compatible object storage) charges **zero egress fees, permanently** —
not a promo, a standing pricing decision. Video hosting cost is almost entirely bandwidth
(egress) — AWS S3/CloudFront charge roughly $0.05–0.09/GB to serve files out. R2 charges $0
for that, at any scale, free tier or paid.

## R2 free tier (verified current, per month)

- 10 GB storage
- 1,000,000 Class A operations (writes/uploads)
- 10,000,000 Class B operations (reads — what a video view triggers)
- Egress: free forever, unconditionally

Past the free tier: storage $0.015/GB-month, Class A $4.50/million, Class B $0.36/million.
Egress stays $0 no matter what.

## The catch

- This is **raw file serving**, not adaptive streaming. No transcoding, no ABR ladder, no HLS
  packaging — you're handing out a single MP4. That's Cloudflare **Stream**'s job (a
  different, paid-per-minute product) — R2 deliberately isn't that.
- You need a Worker (or Pages Function) in front of the bucket to serve it on your own domain
  with correct caching headers. R2's own public `.r2.dev` bucket URLs are rate-limited, not
  meant for production traffic.
- Cloudflare's ToS explicitly allows serving video/large files via R2/Stream/Images. Free-plan
  accounts with unusually aggressive egress can still trip an abuse-mitigation review — that's
  a free-plan anti-abuse thing, not an R2 pricing/ToS issue; paid accounts don't hit it.

## Why this matters for the later discussion

R2's economics are optimized for **write rarely, read/serve a lot** — VOD files, static
assets, images. That distinction turned out to be the deciding factor later, in
[`05-live-dehradun-website-project.md`](./05-live-dehradun-website-project.md), when comparing
R2 against Cloudflare Stream Live for a continuously-writing live video source.
