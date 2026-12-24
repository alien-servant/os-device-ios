# Install OS Device on iPhone (fastest route)

Plain truth: Apple only lets an iPhone install an app signed with an
Apple certificate. This IPA is unsigned — nobody can sign it for you
without an Apple developer certificate. Signing it yourself with a
free Apple ID is the signing process; it takes about 2 minutes.

## Fastest: SideStore (no computer after first setup)
1. Install SideStore once: https://sidestore.io (first setup needs a computer pairing)
2. In SideStore, add this source / install the IPA from Releases:
   https://github.com/alien-servant/os-device-ios/releases/latest/download/OSDevice-unsigned.ipa
3. SideStore signs it with your free Apple ID on the phone. Re-sign every 7 days in SideStore (one tap, Wi-Fi/VPN on).

## Or Sideloadly (computer)
1. https://sideloadly.io on Windows/Mac, plug iPhone in, Trust
2. Drag OSDevice-unsigned.ipa in, type your Apple ID, Start
3. iPhone: Settings > General > VPN & Device Management > Trust

Free Apple ID limits: 3 sideloaded apps, 7-day signing.
Never give your Apple ID password to a signing website.
