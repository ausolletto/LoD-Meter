# Bundled runtime notices

- Node.js: MIT and included third-party licenses. The exact runtime version is
  recorded in build-info.json. Its complete version-specific LICENSE is included
  under licenses/node-LICENSE.txt. Source: https://github.com/nodejs/node.
- Frida Node bindings 17.26.2: package metadata identifies
  `LGPL-2.0 WITH WxWindows-exception-3.1`. The license and exception texts are
  included under licenses/. Binding source and dependent package notices are
  preserved in app/node_modules. Corresponding upstream source:
  https://github.com/frida/frida-node/tree/17.26.2 and
  https://github.com/frida/frida-core/tree/17.26.2.
- Other npm dependencies retain their license/notice files in app/node_modules.
- The Windows .NET Framework is a system dependency and is not redistributed.

The app/node_modules and runtime folders can be replaced independently with
compatible builds. No game binaries or player saves are included in this package.
