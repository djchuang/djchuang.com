---
title: auto podcast feed maker
date: 2005-05-03T00:32:16Z
categories:
  - internet
tags:
  - alt
---

Has anyone seen an auto Podcast feed maker? (or could code one up?) It'd be great to have a web service (PHP code? then lots of people could install it on their own server) that can automatically crawl a specified web page for MP3 files, creates an RSS 2.0 feed, and allow people to subscribe to it.

Here's what I'm thinking: let's say I go to www.djchuang.com/feedme.php, and on the page is a form for me to enter the URL to a web page, like [http://www.liquid-acc.com/mt/archives/downloads/](http://www.liquid-acc.com/mt/archives/downloads/) . Then the feedme.php code would generate an podcast feed (RSS 2.0 feed, with enclosures) of all the MP3s on that page, which can be subscribed to by iPodder. Plus, crawl that page once a day (or when pinged) for new MP3s to add into the podcast feed. Get it? Wouldn't that be nice?

What I did find on the web recently is [www.metrofreefi.com](http://www.metrofreefi.com), a robust directory of free wifi hotspots. I tried to get the [wiPod directory](http://www.metrofreefi.com/wipod.php) (download a directory of wifi freespots in text format, which can be installed onto an iPod), but it wasn't working. I emailed tech support, and they're allegedly working on it.

\[update: [this remcaster php script](https://djchuang.com/2005/05/d1071) does the job! Thanks Nick\]
