## In brief

This privacy policy informs you in accordance with Art. 13 GDPR about which personal data is processed when you visit this website.

In addition to the GDPR, the data protection rules in Germany apply, in particular the Federal Data Protection Act (BDSG).

- This website sets no cookies and uses no tracking and no analytics services.
- It embeds no content from third-party servers, not even external fonts.
- The website runs on a server that I rent from Hostinger, in Germany (Düsseldorf). My web server stores no access logs with IP addresses. More on Hostinger’s upstream proxy is in the section ‘Hosting’.
- If you send me an email, I process your details in order to reply to you.

## Controller

The controller responsible for data processing on this website is:

Andreas Bauer\
Langer Weinberg 6\
97246 Eibelstadt\
Email: funkenundstahl@posteo.de

## Hosting

This website consists of static pages. It is served by a virtual private server (VPS) that I rent from Hostinger and run myself. Contracting party and registered office: Hostinger International Ltd., 61 Lordou Vironos Street, 6023 Larnaca, Cyprus. The data centre is in Germany (Düsseldorf). Hostinger processes data on my behalf. There is a data processing agreement with Hostinger; Hostinger provides it as part of its terms of service.

A reverse proxy (Traefik) runs in front of my web server. It accepts the connection, terminates the HTTPS encryption and forwards the request to the web server. The proxy is part of Hostinger’s server template and is managed by Hostinger, not by me.

### What data is processed

For your browser to display a page, the server needs to know your IP address and send the page back to it. My web server processes the IP address only for the duration of the connection. The proxy in front of it processes it too; how far back its logs go is explained further below.

You are not obliged to provide me with any data. Without your IP address, however, the server cannot deliver the page to you.

My web server writes no access logs: it stores neither IP addresses nor the pages requested or browser details. Technical error messages from my web server may in individual cases contain an IP address. The logs of my web server amount to at most 30 MB (three files of 10 MB each). Once the limit is reached, the oldest file is overwritten.

Whether Hostinger’s proxy, unlike my web server, writes access logs is decided by Hostinger. As of 29 November 2026: no access log is set up for the proxy on the server. Its container logs with error messages are limited to three files of 10 MB each. As with the web server, error messages may in individual cases contain an IP address. The configuration is managed by Hostinger and may change.

If Hostinger processes data itself beyond the proxy, for example to protect its own network, [Hostinger’s privacy policy](https://www.hostinger.com/legal/privacy-policy) applies to that.

### Purpose and legal basis

The purpose is to deliver this website reliably and securely. The legal basis is Art. 6(1)(f) GDPR (legitimate interest in the secure and reliable operation of the website).

### Protecting the server against attacks

The server only allows maintenance access from the internet via SSH with a key. Hostinger’s web console provides a second way in for maintenance. It logs in to the server from an internal address of the hosting provider and is exempt from blocking by fail2ban. For login attempts via SSH, the server stores the IP address, the time and the user name used. The program fail2ban reads these entries: anyone who fails five times within 10 minutes is blocked for 10 minutes. fail2ban deletes the list of blocked addresses after one day. The logs of SSH login attempts, including those of fail2ban, are deleted after 7 days. This does not affect visits to the website.

The purpose is to fend off attacks on the server. The legal basis is Art. 6(1)(f) GDPR (legitimate interest in fending off attacks and in the security of the server).

### Encryption

The connection to this website is encrypted via HTTPS. The certificates are issued by Let's Encrypt. No visitor data is transmitted to Let's Encrypt in the process.

## Contact by email

There is no contact form. If you send me an email, I process your email address, your name if you give it, and the content of your message. I use this data to deal with your enquiry.

- Legal basis: Art. 6(1)(f) GDPR (legitimate interest in answering enquiries)
- Recipient: my email provider Posteo e.K., Methfesselstr. 38, 10965 Berlin
- Storage period: I delete your email once your enquiry has been dealt with, after 6 months at the latest.

## Transfer of data to third countries

I myself transfer no data to countries outside the EU. For Hostinger’s sub-processors, see Hostinger’s [data processing agreement](https://www.hostinger.com/legal/dpa) and [privacy policy](https://www.hostinger.com/legal/privacy-policy).

## No cookies, no tracking, no external embeds

This website sets no cookies and uses no other storage in your browser either, such as local storage. There are no trackers, no analytics services, no advertising and no profiling.

Fonts, scripts, stylesheets and images come exclusively from this website. No content is loaded from third-party servers: no external fonts, no videos, no maps and no social media buttons.

The [calculators](../calculators/) and the [set finder](../set-finder/) work directly in your browser. Your inputs and your choices are neither transmitted nor stored. Some links pass on a choice or your inputs in the page address, for example when you switch language or go to the cord calculator or the set finder. In the set finder, a choice you have changed can also appear in the address. These details are not sent to my server, but they can appear in your browser history.

Articles link to sources from other providers. Only when you click such a link does your browser open the third-party page. Its privacy policy applies there.

## Your rights

Insofar as I process personal data about you, under Articles 15 to 21 GDPR and subject to the conditions set out there you have the following rights:

- access to your data,
- rectification of inaccurate data,
- erasure,
- restriction of processing,
- data portability,
- the right to object to the processing (see below).

To do so, send me an email at funkenundstahl@posteo.de. You can find the text of the GDPR on [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj).

### Right to object under Art. 21 GDPR

If I process data on the basis of a legitimate interest, you can object to the processing at any time on grounds relating to your particular situation. An informal email to funkenundstahl@posteo.de is sufficient.

### Right to lodge a complaint under Art. 77 GDPR

You have the right to lodge a complaint with a data protection supervisory authority. The authority responsible for me is the [Bavarian Data Protection Authority (Bayerisches Landesamt für Datenschutzaufsicht, BayLDA)](https://www.lda.bayern.de/de/kontakt.html), Promenade 18, 91522 Ansbach.

## Changes to this privacy policy

If the data processing on this website changes, I will update this privacy policy. The version published here at any given time applies.

## Last updated

This privacy policy was last updated on 2 January 2027.

The information on the web server and on securing the server is based on my server configuration. The configuration of Hostinger’s proxy is not in the repository; the information on it is based on a check on the server on 29 November 2026.
