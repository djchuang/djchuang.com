---
title: WordPress quit working
date: 2005-06-28T20:40:47Z
categories:
  - internet
  - journal
tags:
  - wordpress
  - alt
---

Unbelievable. This website was hacked into, around 8:38pm last night, by someone routed through an IP address in Amsterdam. (I'm here in metro Washington DC). After a [desperate plea for help](http://wordpress.org/support/topic/37707) and searching the Web for answers and [contacting technical support at my web host](http://www.totalchoicehosting.com/web-hosting-support.html), we were able to return online. Special thanks to [Matt Constantine](http://designmc.com/)!

\[update\] Looks like I was a victim of a security flaw. Now there's [WordPress 1.5.1.3](http://wordpress.org/development/2005/06/wordpress-1513/). And thanks to [Joel](http://joel.fouse.net/) for catching a missing plugin; now installed.

Recap highlights: The problem was that I wasn't able to browse to my website nor my WP admin nor any permalinks nor pages. (my browser status line said: "Waiting for..." for a long time; apparently no response from the server?) Tech support thought my .htaccess was excessively long. I spent much time examining my .htaccess files for errors, troubleshooting carefully using the WordPress codex: [Fixing Permalink Problems](http://codex.wordpress.org/Using_Permalinks).

To keep my .htaccess file short, simple, and sweet, I use these [Alternative Rewrite Rules](http://boren.nu/archives/2004/10/08/alternative-rewrite-rules/) on the .htaccess file.

I started looking at my raw web log around the time of the last database access timestamp. I shared with [Matt](http://designmc.com/) a portion of my raw web log. [Matt](http://designmc.com/) observed some files were modified in my WordPress /themes/ and /plugins/ directories. Some foreign hacker logged in to my WP admin. Not good..

I looked at the themes briefly; then it dawned on me that this was not the first time [I've had problems with plugins](https://djchuang.com/2005/05/d1080), though this one was malicious. [To deactivate a plugin, any plugin, when the admin dashboard is broke, just delete the plugin.](http://wordpress.org/support/topic/10402) I zapped all my plugins.

Immediately, I was able to access my WordPress admin dashboard again! Immediately, I changed my password. Immediately, I wrote this blog post to update all of you patient readers waiting for this website to respond.

WordPress Tip: when the WordPress website is not working, whether admin or the whole site, also add to your troubleshooting list: check the plugins!

To do: I've noticed several new WordPress installs with broken RSS feeds. Wish to find an easy step-by-step instruction on fixing WordPress RSS feeds. (not sure if it's a permalink issue or what; the few I've had run-ins with on broken feeds have used default templates, like the [Mosaic Podcast blog](http://www.mosaic.org/podcast/))
