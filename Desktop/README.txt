LoD Meter desktop app

Double-click Launch_LoD_Meter.cmd to compile and open the native Windows app.
It uses the Windows compiler already on this PC. No browser or Electron download is needed.
After the first build, open LoD_Meter.exe directly.

The app reads the current localhost capture service. Existing PowerShell capture can stay running.
For later sessions, Start capture launches Node and Frida with hidden windows.
Stop capture only stops a collector launched by this app; it never closes the game.
Closing the app stops only its owned capture/service processes.

Build output: build.log. Capture diagnostics: ../desktop-capture.log.
Live statistics remain experimental. Crit, recovery, delayed procs and Kill Gold ownership are incomplete.

Source delimiter/literal checks passed; Windows reference assemblies exist.
Compilation and visual launch have not run because the session command runner fails during sandbox provisioning.
