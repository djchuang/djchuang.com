---
title: Is Cloudflare Causing WordPress Redirect Loop?
date: 2022-07-05T18:30:00Z
categories:
  - blog
  - internet
tags:
  - cloudflare
  - wordpress
  - alt
---

How I fixed the WordPress installation on my web hosting service when it had a wp-admin redirect loop. I'm sharing this in hopes it will save hours of time for others.

First, I had registered a new domain name using the [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/), which is one of the very few domain registrars that has at-cost pricing for registration and renewal. Then I setup my new domain name to point to the web hosting shared IP address by [adding a DNS A record](https://www.cloudflare.com/learning/dns/dns-records/dns-a-record/).

I did a fresh installation on my web hosting service ([inmotionhosting.com](https://djchuang.com/inmotionhosting)) using **Softaculous**, and that was very easy. I was able to go to my new website (or new blog) home page, and see everything a-okay. However, but I got this redirect loop error message when I tried to go to **example.com/wp-admin** where I would normally go to login for the WordPress Admin Dashboard.

![redirect loop error](/wp-content/uploads/alt/2022/07/redirects-too-many-times.png)

And, depending on your web hosting, you might have 1 of these 2 error messages:

**Temporarily Unavailable**  
We apologize for the inconvenience, but this page is currently unavailable. Please check back again later.

**429 Too Many Requests**  
The requested URL is rate-limited and has received too many requests within a short amount of time.

### How I fixed the redirect loop for WordPress Admin and a Domain Registered at Cloudflare

I found more than a handful of articles with [troubleshooting tips to fix the redirect loop on WordPress](https://trustiko.com/this-webpage-has-a-redirect-loop-wordpress-fix/) like at [here](https://www.godaddy.com/help/fix-redirect-loop-error-in-wordpress-28009) and [here](https://themeisle.com/blog/too-many-redirects-wordpress/) and [here](https://blog.hubspot.com/website/fix-redirect-loop-error-wordpress). Those tips may fix other people's WordPress situation, but it did not fix mine.

What I had to do was go back to the [Cloudflare admin dashboard](https://dash.cloudflare.com/) and turn off proxy for the 2 DNS records that pointed to my web hosting server.

![](/wp-content/uploads/alt/2022/07/dns-proxy-.png)

Then I made a new installation of WordPress via Softaculous. Went all the way through to the admin link example.com/wp-admin and made sure everything was working. Then, and only then, I went back to the [Cloudflare admin dashboard](https://dash.cloudflare.com/) and turn ON proxy for those 2 DNS records.

Why did this make a difference, a big difference? It has something to do with how SSL works from a user's web browser to the Cloudflare DNS and that goes to the web server. When that SSL connection is proxied by Cloudflare (instead of directly connected, without proxy), the WordPress admin and web server and SSL status gets confused and messed up or something that makes it not work. Hope this was helpful.  

### Other References

https://stackoverflow.com/questions/54728448/how-to-fix-the-https-wordpress-wp-admin-redirect-loop

https://community.cloudflare.com/t/endless-redirect-with-wordpress/3914/6

https://wordpress.stackexchange.com/questions/264070/redirect-loop-when-trying-to-login-to-wp-admin

https://community.cloudflare.com/t/wordpress-admin-ssl-login-issue/67386/4

https://wordpress.stackexchange.com/questions/272660/cloudflare-and-ssl-breaks-wordpress-mixed-content-unable-to-use-admin

https://community.cloudflare.com/t/ssl-redirects-wordpress-admin-to-a-404/43256/2

Fix For Redirect Loops on WordPress with CloudFlare's Flexible/Universal SSL  
https://www.icontrolwp.com/blog/enabling-cloudflares-universal-flexible-ssl-wordpress-without-infinite-redirect-loops/
