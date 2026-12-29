---
title: how to convert itunes podcast link to rss feed
date: 2012-02-01T05:51:00Z
categories:
  - posterous
tags:
  - converter
  - feed
  - link
  - podcast
  - rss
  - URL
  - alt
---

There's a way to subscribe to podcasts without having to install iTunes on your PC or Mac. But, some podcasts only provide an iTunes link for subscribing to their podcast. Very inconvenient to have to go into iTunes to find the "Copy Podcast URL" menu item on a right-click. Here's several ways to get the actual RSS feed for a podcast via web apps:

[http://itunes.so-nik.com/](http://itunes.so-nik.com/)

iTunes Podcast URL Extractor [http://snipplr.com/view/52465.64822/](http://snipplr.com/view/52465.64822/) for the self-install PHP code

[http://picklemonkey.net/flipper/convert.php](http://picklemonkey.net/flipper/convert.php) - dynamic in-line converter

iTunes feed extractor - self-install Python code 

|     |     |
| --- | --- |
| 1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9<br>10<br>11<br>12<br>13<br>14<br>15<br>16<br>17<br>18<br>19<br>20<br>21<br>22<br>23 | #!/usr/bin/env python<br><br>  <br><br>import plistlib<br><br>import urllib2<br><br>import sys<br><br>  <br><br>ITUNES\_VER \= '7.4.1'<br><br>  <br><br>USER\_AGENT \= 'iTunes/' + ITUNES\_VER<br><br>  <br><br>def get\_props(url):<br><br>    request \= urllib2.Request(url)<br><br>    request.add\_header('User-Agent', USER\_AGENT)<br><br>    response \= urllib2.urlopen(request)<br><br>    return plistlib.readPlistFromString(response.read())<br><br>  <br><br>def get\_feed(url):<br><br>    props \= get\_props(url)<br><br>    return props\['items'\]\[0\]\['feedURL'\]<br><br>if \_\_name\_\_ \== '\_\_main\_\_':<br><br>    for url in sys.argv\[1:\]:<br><br>        print get\_feed(url) |
