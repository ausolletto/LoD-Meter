# LoD Meter managed Windows updates

This extends the existing WinForms shell and bundled Node/Frida package. No game
attachment is used by the updater, tests or release pipeline. The installed G:
application, saves, presets and recordings are unchanged by this implementation.
`UPDATER_BASELINE.md` records the stacked-PR/#5 reconciliation and release gate.

## Trust and distribution

Startup checks and **Updates → Check for Updates** fetch private GitHub Releases
through the authenticated repository API. Only published `vX.Y.Z` Stable or
`vX.Y.Z-beta.N` Beta releases on the selected channel are considered. Versions use
numeric SemVer precedence. No credential is included in the EXE, source, package,
command line or logs. The masked Connect GitHub dialog saves a repository-scoped
fine-grained Contents:read token using Windows Credential Manager. It can be
removed with Forget credential or Credential Manager. Expiry/revocation/network
failure disables updates, not the DPS meter. Tokens remain in process memory
while a request is made; this does not protect against a compromised user account.

Metadata is fetched from the fixed repository API over HTTPS; the manifest has a
detached **RSA ≥3072 / SHA-256 PKCS#1 signature**, verified with a compiled public
key. Its SHA-256 package digest, compressed size and complete per-file hashes and
lengths are verified again by the helper. Redirects are limited to GitHub's asset
CDNs and receive no Authorization header. There is no arbitrary feed URL or
signature/hash bypass. Asset authenticity does not depend on a checksum uploaded
beside an untrusted ZIP alone. The signer attests the exact approved source commit.

Downloads use unique `.part` files; only complete, hash-verified files become
cached ZIPs. Interrupted downloads restart; partial files are never installed.
Power loss may leave an unused `.part` or staging directory. Nothing automatically
prunes recordings, historical versions or failed staging evidence.

## Managed layout and install transaction

```text
G:\LoD-Meter\
  Managed\
    LoD Meter Launcher.exe     # stable protocol-1 entry point
    LoD Meter Updater.exe      # protocol-1 manual recovery helper
    managed-install.json
    state.json / state.json.bak
    versions\<version>\       # complete immutable application + bundled runtime
    staging\<unique-id>\      # never the live application
    cache\                    # downloads and signed metadata, never user saves
  Recordings\Current\         # existing data directory reused unchanged
  Applications\               # legacy versions retained
  Workspace\                  # research/checkpoints retained
```

The launcher verifies installed signed files before starting the active version
with explicit `--data-dir G:\LoD-Meter\Recordings\Current`. Existing data files
remain outside replaceable versions. Imported preset/config/reference files under
that data directory remain there. References to external game saves stay read-only.
Managed storage requires a local NTFS volume. First setup restricts the newly
created Managed folder to the installing Windows user, Administrators and SYSTEM;
it does not change permissions on existing recordings or the parent G: tree.

Checking never installs. Downloading requires approval. The window closes and a
**separate helper** waits for the exact parent PID/start time, requests final
approval, and independently checks activity and package integrity. It refuses
while the game, another meter, a recognized capture/research observer, or an
uninspectable candidate process exists. **Close the game as well as stopping
capture.** WMI failure fails closed. The helper never kills those processes.
Arbitrary third-party observers cannot be identified perfectly by name; requiring
the game closed ensures none is attached to a live game process. Keep it closed
through installation; activity is rechecked immediately before pointer commit.

The helper validates archive paths (including ADS, traversal, Windows reserved
names, case collisions and symlink/reparse entries), lengths and hashes, runs the
existing offline package self-test against staging, and renames a complete stage
to a new version folder. Only then does it atomically replace the small active
state file on the same volume, retaining its backup. Executables in a running
version are never overwritten or deleted. Every prior version remains available.
Insufficient disk space or health/integrity failure leaves the old pointer intact.
Allow space for downloaded ZIP + extracted version + retained backups (at least
several GB); storage errors are safe failures, not reasons to delete recordings.

Rollback verifies the previous signed version, changes only the pointer and
retains the highest-seen version fence. A subsequent normal update must exceed
that version. Corrupt state recovers from a backup only if the backup's version
is verified, with an idle-process check and explicit recovery approval in the
launcher. Staging is not activated based on directory timestamps. This is not
a filesystem-wide transaction or a guarantee against failing storage hardware.
There are no schema-changing data migrations in protocol 1, so rollback does not
need to downgrade user data. Future incompatible data migrations must introduce a
reviewed backup/compatibility protocol before release.

## Publisher commissioning — explicit owner actions, not performed here

1. Review/merge the candidate stack and implementation into main according to
   `UPDATER_BASELINE.md`. Do not merge #18 into production simply to resolve the
   stack. Review production native guards; the release build excludes standalone
   research hosts/agents and does not change `capture.mjs` or native safety checks.
2. On a secure Windows signing account, run
   `./scripts/new-update-key.ps1 -OutputDirectory <NEW-PRIVATE-DIRECTORY-OUTSIDE-REPO>`.
   Keep `signing-key.dpapi` private, restrict filesystem access, and back it up
   securely. DPAPI ties it to that Windows user; plan a secure signing-key recovery
   backup. Only `update-public-key.xml` is committed as
   `releases/update-public-key.xml` after review. Never commit the private key.
3. Create the **release-signing environment** and authenticate the GitHub CLI
   on that signing account. Run
   `./scripts/provision-signing-secret.ps1 -EncryptedKeyFile <PRIVATE-DIRECTORY>/signing-key.dpapi`.
   This decrypts with DPAPI CurrentUser and passes the RSA XML directly to
   `gh secret set` through redirected standard input, without putting it in an
   argument, source file or console output. It creates environment secret
   `LOD_RELEASE_SIGNING_KEY`. Never echo it to a transcript/chat or source file.
   The decrypted XML must match the reviewed public key. The pipeline rejects
   mismatches and refuses missing keys. No real signing key is generated here.
4. Protect main and `releases/*` with PR review/CODEOWNERS and restrict who can
   dispatch release workflows. Configure required reviewers and prevent self
   review/bypass on the release-signing environment where your private-repo plan
   supports it. GitHub plan restrictions apply; the reviewed allowlist remains
   mandatory even where environment reviewers are unavailable. Do not substitute
   a repository-wide signing secret accessible to arbitrary branch workflows.
5. After reviewing a build source already on main, add exactly one entry such as
   `{"version":"0.7.0-beta.1","channel":"beta","commit":"<40-lowercase-hex-source-SHA>"}`
   to `releases/approved.json` in a **separate reviewed policy commit**. The source
   commit precedes the approval-policy commit; there is no self-referential SHA.
6. Dispatch **Approved Windows release** from main with that exact identity and
   `publish=false`. Review tests/package artifacts. A deliberate second dispatch
   with `publish=true` additionally requires signing-environment access/approval,
   then publishes a new version. Existing release assets are never overwritten.
   Tags/versions are unique, immutable by policy. Protect published releases
   against manual replacement. Stable is not inferred from a branch name.

The committed allowlist is empty and the developer trust constant is empty:
uncommissioned/test builds cannot install updates. The preview/test kit is not an
approved first install. RSA update signatures are distinct from Authenticode;
Windows SmartScreen may still warn on an unsigned initial executable. Obtain the
first installer only from the authenticated reviewed workflow/release and verify
its provenance and hashes before executing. Code signing can be added without
weakening the mandatory package signature.

GitHub references: [release assets API](https://docs.github.com/en/rest/releases/assets),
[environment approvals and secrets](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments).

## Exact first installation/migration on G: — after release approval

1. Close the game and all meter/capture/research processes normally. Keep
   `G:\LoD-Meter\Applications`, `Workspace` and all `Recordings` folders intact.
   Back up `G:\LoD-Meter\Recordings\Current` and its configuration/preset files
   to a separate disk. Do not edit an active game save or copy it into the package.
2. Download the approved release assets once into a new temporary folder:
   `LoD Meter Setup.exe`, `LoD Meter Setup.exe.config`, `payload.zip`,
   `payload.zip.json` and `payload.zip.sig`. These are the initial trust bootstrap,
   not files to overwrite onto an existing portable installation.
3. In PowerShell from that folder run:

   ```powershell
   & '.\LoD Meter Setup.exe' --bootstrap 'G:\LoD-Meter\Managed' "$PWD\payload.zip"
   ```

   Approve the helper prompt. `Managed` must be new/empty; it refuses existing
   installs. The installer reuses `Recordings\Current` without changing any existing
   bytes and does not run legacy data migrations. If an older installation stores
   settings elsewhere, keep that folder and copy only the desired settings/preset
   files to `Recordings\Current` **after backing up both**, never overwrite a
   same-named capture or save. Do not move historical captures to enable updates.
4. Create a desktop shortcut to
   `G:\LoD-Meter\Managed\LoD Meter Launcher.exe` with no arguments. Keep the old
   shortcut until you have checked data/history in the managed app. The old app
   remains available at its original G: location; this implementation does not
   alter that shortcut automatically.
5. Open the managed launcher, select Stable or Beta in Updates, then Connect
   GitHub using a read-only repository token. Check once manually. Future startup
   checks run automatically; downloads and installs remain approval-only.

First-install interruption before the stable launcher/marker exists: rename the
entire **failed Managed folder only** to `Managed.failed-<date>` after checking its
absolute path. Retry bootstrap into a new empty Managed directory. Never rename or
delete the parent `G:\LoD-Meter` or its Recordings/Applications/Workspace folders.

## Rollback/recovery

Prefer **Updates → Roll back** with game/capture stopped. If the UI cannot open,
close every meter and run:

```powershell
& 'G:\LoD-Meter\Managed\LoD Meter Updater.exe' --rollback 'G:\LoD-Meter\Managed'
```

Approve the prompt, then use the launcher. The current and previous versions are
retained. If both state and backup are invalid, do not guess an active folder or
edit signature files: preserve the failed Managed folder, keep the data directory,
and bootstrap a reviewed installer into a fresh Managed folder. Protocol-1 root
launcher/trust-key rotation is an explicit reviewed bootstrap repair; it is not
silently overwritten by an in-app update. A package requiring protocol 2 fails
closed until that separately approved bootstrap migration exists.

## Tests and Windows kit

Run `npm test`, `./scripts/test-updater.ps1`, and
`./Desktop/build-desktop.ps1 -OutputDirectory <NEW-DIRECTORY> -Production -NoArchive`.
`updater-windows.yml` builds a full Windows preview and downloadable test kit.
The kit's `Run-Windows-Tests.ps1` creates synthetic installations under a new temp
directory. Its RSA private key exists only in memory. Tests cover upgrade,
rollback, version precedence, signature and package/file corruption, ZIP attacks,
interrupted extraction/commit/download, credential stripping on redirects, activity
changes before activation and exact user-data preservation. They never attach to
the game or change the installed application. The preview has no production trust
key; it is for review and offline UI/self-test validation, not first installation.

`./scripts/test-update-signing.ps1` also builds a production-layout application
using a freshly generated **test** signing key held only in memory/environment,
runs the actual signing/packaging script, and verifies/extracts its complete signed
package into an isolated temporary store. It refuses to run when a production
signing key is already present. This does not commission a publisher or publish
a release. Real bundled upgrade tests use two signed version envelopes over the
same preview application payload; synthetic tests separately change file contents.
No authenticated live-release installation or installed G: migration is claimed
as tested before an approved release and publisher key exist.
