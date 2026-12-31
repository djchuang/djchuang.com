---
title: Custom URLs on New Google Sites with too many redirects?
date: 2026-12-31T14:00:00-08:00
draft: false
---

## How to fix error

I know it's supposed to just work when you follow the instructions provided, like the ones at [steegle.com/google-sites/how-to/assign-custom-url-domain-personal](https://www.steegle.com/google-sites/how-to/assign-custom-url-domain-personal) - but what do you do when it doesn't work? For instance, I was getting this perpetual endless loop of redirects.

![Browser error: This page isn’t working, redirected you too many times](/wp-content/uploads/info/page-custom-urls-1.png)

After over an hour of research, I finally found that the problem I was experiencing was due to using **Cloudflare DNS** with incompatible settings.

Here's the explanation and solution from Cloudflare support: [Why does Flexible SSL cause a redirect loop?](https://support.cloudflare.com/hc/en-us/articles/115000219871-Why-does-Flexible-SSL-cause-a-redirect-loop-)

A couple other explanations:

-   [My website goes in a redirect loop after enabling Cloudflare](https://www.siteground.com/kb/website-goes-redirect-loop-enabling-cloudflare/) (siteground)
-   [Fixing Redirect Loop on Cloudflare SSL](https://blog.runcloud.io/2018/07/23/fixing-redirect-loop-on-cloudflare-ssl.html) (runcloud)

![Redirect Detective showing a chain of repeated redirects](/wp-content/uploads/info/page-custom-urls-2.png)

[redirectdetective.com](http://redirectdetective.com) is a very useful utility to trace where that URL is redirecting you to
