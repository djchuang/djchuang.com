---
title: How to subscribe to iTunes podcasts on Android
date: 2013-08-31T15:08:39Z
categories:
  - internet
tags:
  - podcast
---

Too often I'm finding podcasts that only have an iTunes feed, and neglecting the significant numbers of people using Android and non-iOS devices and/or don't have iTunes installed on the desktop (and don't want to).

![podcasts](https://djchuang.com/wp-content/uploads/2013/08/Screenshot_091013_022743_PM-170x300.jpg)**Hey podcasters**, please post **both** the iTunes feed **and** the RSS feed for all your listeners; maximize your listening audience size and increase it by [24.9%](#androidstats)!

Yet all is not lost! Underneath every iTunes podcast feed link is embedded a simple RSS feed! There are 3 ways to get at that:

[itunes.so-nik.com](http://itunes.so-nik.com/) : **iTunes Podcast URL Extractor**

[feedflipper.net](http://feedflipper.net/) [Feed Flipper](http://feedflipper.net/): **Free iTunes Podcast to RSS Converter**

And, here's a bookmarklet you can copy-and-paste into your browser's bookmarks toolbar, courtesy of [djm - Bookmarklet: Convert iTunes Store Podcast URL into actual feed URL](https://gist.github.com/djm/2465343) ::  
javascript:(function(){var a,c,e="//itunes.apple.com/lookup?id=";function b(h){var i=/id=?(\[\\d\]+)/i;var g=h.match(i);if(g){return g\[1\]}else{return false}}function d(g){var i=new XMLHttpRequest();i.open("GET",e+g,false);i.send(null);var h=i.responseText;parsed=JSON.parse(h);if(parsed&&parsed.resultCount>0){return parsed.results\[0\].feedUrl}else{return false}}a=b(window.location.toString());if(a){c=d(a);if(c){var f=document.createElement("h1");f.innerHTML=c;document.body.innerHTML="";document.body.appendChild(f)}else{alert("Failed to retrieve feed from the iTunes API")}}else{alert("Failed to parse the Apple's Artist ID.")}})();

<a id="androidstats"></a>By the numbers. Around the world, smartphone sales are heavily skewed to Android over iOS--sales in Q4 2012 were [**70.1% Android** vs. 21% iOS](http://techland.time.com/2013/04/16/ios-vs-android/); on the flip side, mobile browser usage statistics: [60.1% iOS vs. 24.9% Android](http://techland.time.com/2013/04/16/ios-vs-android/) ([NetMarketShare](http://techland.time.com/2013/04/16/ios-vs-android/) March 2013).

cf. [how to convert itunes podcast link to rss feed](http://djchuang.wordpress.com/2012/01/31/how-to-convert-itunes-podcast-link-to-rss-feed/); FeedFlipper was also suggested in this MetaFilter thread [Need help subscribing to podcast in Android](http://ask.metafilter.com/209970/Need-help-subscribing-to-podcast-in-Android)

p.p.s. If you want to do it the long way, here's instructions from Dave Taylor: [How do I figure out my iTunes Podcast URL?](http://www.askdavetaylor.com/how_to_figure_out_itunes_podcast_url.html)

\[update\] via Michael Sitarzewski's [How to get the original RSS feed for a podcast in iTunes](http://www.zerologic.com/Blog/How-to-get-the-original-RSS-feed-for-a-podcast-in-iTunes.html) -- Download itunesFeedExtractor PHP Script: [itunesFeedExtractor](http://msitarzewski.s3.amazonaws.com/downloads/itunesFeedExtractor.php.zip)
