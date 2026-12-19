Does an HTML planner run on an iPhone from a ZIP?

Probe 1 is ONE self-contained file: inline CSS, inline JavaScript, nothing external.
Probe 2 is several files, the way Aura is built: index.html + style.css + app.js + page2.html.

Both were confirmed working in desktop WebKit from a file:// address, so if either
fails on an iPhone or iPad the cause is iOS, not a broken probe.

On the device: AirDrop or email ios-probe-planner-test.zip to yourself, open the Files
app, tap the ZIP to expand it, then tap probe-1-single-file.html. Read what the page
says about itself. Then open probe-2-multi-file and tap index.html.

What each result means:
  Probe 1 says "JavaScript RAN"      -> a single-file HTML planner CAN be sold as a ZIP.
  Probe 1 says "JavaScript did NOT"  -> no HTML planner runs this way, however it is built.
  Probe 2 differs from probe 1       -> the limit is about separate files, not about scripts.
