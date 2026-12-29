---
title: How to migrate multiple blogs into WordPress 3.0
date: 2010-06-22T01:33:54Z
categories:
  - internet
tags:
  - blog
  - export
  - import
  - migrate
  - wordpress
  - alt
---

While the Multi-Site feature of WordPress 3.0 can run a network of multiple blogs, how to get there from existing WordPress blogs running on separate installations into one installation has been quite a learning process.

This blog post a place to share how I'm doing it, and please do add a comment as you learn how to do the export + import to merge your blogs together into one. These are the main steps, and may not include every single detail that may be required in your specific instance, since every web host setup may be different & unique.

1.  [Install WordPress 3.0](http://wordpress.org/) onto a web server. I made a brand [new installation](http://codex.wordpress.org/Installing_WordPress#Famous_5-Minute_Install) from scratch. (I'm using an independent hosted web server.)
2.  [Turn on the "multi-site" feature](http://codex.wordpress.org/Create_A_Network) to [create a network](http://codex.wordpress.org/Create_A_Network) for multiple blogs. (e.g. [define WP\_ALLOW\_MULTISITE in wp-config.php](http://wptheming.com/2010/03/wordpress-3-0-enable-network/); I used a "subdirectories" install.)
3.  Manually install the [WordPress MU Domain Mapping plugin](http://wordpress.org/extend/plugins/wordpress-mu-domain-mapping/) - use the [**trunk version**](http://plugins.svn.wordpress.org/wordpress-mu-domain-mapping/trunk/)(!) for [3.0 compatibility](http://ottopress.com/2010/wordpress-3-0-multisite-domain-mapping-tutorial/). Put sunrise.php and domain-mapping.php into the right directories. Activate plugin.
4.  Enable domain mapping using instructions at [WordPress 3.0: Multisite Domain Mapping Tutorial](http://ottopress.com/2010/wordpress-3-0-multisite-domain-mapping-tutorial/) as a reference (the exact details didn't fit my server configuration)
5.  Install the WordPress importer in the 3.0 blog (Dashboard> Tools> Import> WordPress )
6.  For each existing blog, do these steps:
    -   Add a new sub-site in the 3.0 blog for the existing blog (Dashboard> Super Admin> Sites> Add New )
    -   Export content from the existing blog (Dashboard> Tools> Export)
    -   Login to the backend of the new sub-site, and then import the .XML file via the 3.0 blog's import function (Dashboard> Tools> Import> WordPress ) \[cf. [alternative way to migrate](http://www.clausconrad.com/blog/migrating-a-bunch-of-wordpress-blogs-to-a-single-wordpress-3-multi-site-installation) is to export from the old blog's database tables and import directly into the new 3.0 blog's database\]
    -   Map the existing blog's domain name to the sub-site (Dashboard> Super Admin> Domains> New Domain ) \*
    -   Edit the site info for each individual blog to map an existing domain in the 3.0 config (Dashboard> Super Admin> Sites > Edit ) \*
    -   \* Somewhere along the way, you may need to change the domain DNS info or something, and this is the step I haven't figured out yet
7.  Now you've got content from existing multiple blogs migrated into one 3.0-powered blog. With WordPress 3.0 being so new, many themes and plugins may not be compatible. So, if your most concerned about getting content consolidated, the above procedure may be the way to go. If you want customized functionality and customized design, separate WordPress installs may be better.

Other articles that may be helpful:

-   [Enabling WordPress 3.0 Multisites on GoDaddy](http://help.godaddy.com/article/6143)
-   According to [this article about DreamHost](http://planetwp.net/2010/06/19/wordpress-3-0-multi-site-on-dreamhost/), "Multi-Site is not supported on our shared servers. You will need a PS to enable the feature. You will also need wildcard DNS which also requires a PS."
-   [Installing Wordpress on Hostgator](http://www.webguide4u.com/installing-wordpress-hostgator/)
-   <ins datetime="2010-06-22T19:12:40+00:00"><a href="http://wordpress.org/support/topic/413132">Can I import multiple standalone blogs into 3.0?</a> [issue re: domain mapping]</ins>
-   [Multiple installs/blogs upgrade to 3.0 multisite](http://wordpress.org/support/topic/404321)
-   [WP3 Multi Blogs Questions](http://wordpress.org/support/topic/382722)
-   [WordPress 3.0 Multisite With Multiple Domains Setup](http://www.interconnectit.com/840/wordpress-3-0-multisite-with-multiple-domains-setup/) \[interconnectit.com\]
