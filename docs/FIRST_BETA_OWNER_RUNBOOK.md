# First Windows Beta — owner-run commissioning and G: installation

These are **future owner actions**, separate from integration validation. No step
in this document has been performed against a publisher key, release, installed
application, save, account configuration or recording by the integration agent.
Do not paste a key or token into chat, command arguments, source, logs or a PR.

## A. Review and approve the integration

1. Review the single release-integration PR targeting `main`, its full diff,
   `BETA_RELEASE_READINESS.md`, PR #5 reconciliation and CI artifacts. The proposed
   version is **0.7.0-beta.1**. It includes #8–#17 and #19, not #18. Native Gold/
   EXP/Diamond research capture remains disabled in production; accounting/replay
   interfaces remain available with evidence-qualified/unavailable states.
2. Approve a **merge commit** into main to retain the reviewed #19 ancestry. Do
   not squash/rebase away the pinned ancestor unless a separate reviewed baseline
   policy explicitly substitutes an equivalent integration identity. Do not
   automatically merge the old stacked PRs again. Closing them is an owner action.
3. Configure main/CODEOWNERS protection for updater code, workflows and `releases/`.
   Check GitHub plan support for protected environment reviewers; require separate
   release approval and prevent self-review/bypass where supported. The reviewed
   exact release allowlist remains mandatory on all plans.

## B. Commission signing on a secure Windows signing account

1. After approval, run from the reviewed checkout, as the signing Windows user:

   ```powershell
   ./scripts/new-update-key.ps1 -OutputDirectory '<NEW-PRIVATE-DIRECTORY-OUTSIDE-REPO>'
   ```

   This is the first creation of the **real** publisher RSA key. This integration
   did not run it. The script stores an encrypted CurrentUser-DPAPI private export
   and a public XML file; it does not print the private key. Protect and back up
   the signing material using the owner's recovery policy. DPAPI requires the
   same Windows account/machine context; plan a secure recoverable backup before
   releasing anything. Do not treat a CI test key as the publisher key.
2. Review **only** `update-public-key.xml` into
   `releases/update-public-key.xml` through a separate PR. Never commit the DPAPI
   file or private XML. Verify its public fingerprint out of band. The build
   embeds only the public key and refuses a private-key file as build trust.
3. Create the `release-signing` environment with appropriate access/approval
   protections. Authenticate `gh` on the signing account and run:

   ```powershell
   ./scripts/provision-signing-secret.ps1 -EncryptedKeyFile '<PRIVATE-DIRECTORY>/signing-key.dpapi'
   ```

   It supplies the decrypted key through redirected standard input directly to
   environment secret `LOD_RELEASE_SIGNING_KEY`; it never passes it in a command
   argument or prints it. This is an owner-authorized settings change, not part
   of the integration run. Keep the secret environment-scoped.
4. Choose the exact **main source commit containing the reviewed public key**.
   Its ancestry must include #19. In a later reviewed policy commit, add exactly:

   ```json
   {"version":"0.7.0-beta.1","channel":"beta","commit":"<EXACT-40-HEX-SOURCE-COMMIT>"}
   ```

   to `releases/approved.json`. Approval is a later policy commit, avoiding a
   self-referential commit SHA. The integration leaves this list empty.
5. Dispatch `Approved Windows release` from main with that source identity and
   **publish=false**. Review the tested production artifact and hashes. Only after
   separate owner approval dispatch **publish=true**, satisfy environment approval,
   and publish the unique Beta tag. Nothing in this integration dispatches it.
   Existing assets/tags must never be replaced. Signing must match embedded public
   trust, compiled package version and production-layout metadata.

## C. First G: managed installation — only after an approved release exists

1. As the normal meter Windows user, close the game, every meter, capture and
   research observer normally. Do not delete or replace old installations.
   Back up `G:\LoD-Meter\Recordings\Current`, including user history, presets and
   `desktop-settings.json`, to a separate disk. Keep `Applications` and `Workspace`.
   Active game saves remain at their original game-managed location; never migrate
   them into an application version folder. Imported snapshots belong in the data
   directory or another explicitly selected external directory, not in `Managed`.
2. Verify G: is a local NTFS volume with room for the ZIP, an extracted version and
   retained backups. Obtain the first installer only from the authenticated,
   reviewed GitHub release. Check release identity and hashes. Update signatures
   do not imply Windows Authenticode/SmartScreen approval of the initial EXE.
3. Download once into a new temporary folder: `LoD Meter Setup.exe`, its `.config`,
   `payload.zip`, `payload.zip.json` and `payload.zip.sig`. Do not use the unsigned/
   uncommissioned integration test kit as an installer. From that folder run:

   ```powershell
   & '.\LoD Meter Setup.exe' --bootstrap 'G:\LoD-Meter\Managed' "$PWD\payload.zip"
   ```

   Approve the explicit helper prompt. `Managed` must be new/empty. Setup secures
   that new directory for the installing user/Administrators/SYSTEM and reuses
   `Recordings\Current`; it does not overwrite data or alter the legacy shortcut.
4. Create a new shortcut to `G:\LoD-Meter\Managed\LoD Meter Launcher.exe` without
   arguments. Verify data/history in the managed app before retiring the old
   shortcut. The external user `saved-history.json`, when present, takes priority
   over bundled reference reports. Existing native catalogs remain immutable
   shipped assets; do not copy an old/unverified catalog into the new version.
5. In Updates choose **Beta**, Connect GitHub with a repo-limited Contents:read
   credential, and Check for Updates. The credential is stored only in Windows
   Credential Manager, never beside the EXE. Startup checks do not install. Each
   future installation still needs approval and a closed game/idle collector.

## D. Rollback and recovery

Prefer Updates → Roll back after closing the game/capture. If the application
cannot open, run the stable helper as the same Windows user:

```powershell
& 'G:\LoD-Meter\Managed\LoD Meter Updater.exe' --rollback 'G:\LoD-Meter\Managed'
```

Approve the prompt and reopen the launcher. It verifies previous signed files;
recordings, presets, save snapshots and account settings are not downgraded.
Corrupt active binaries can be rolled back without requiring those corrupt bytes
to verify. If bootstrap was interrupted before its stable launcher exists, preserve
the failed **Managed directory only**, rename it after verifying the exact path,
and retry the reviewed bootstrap into a new empty Managed directory. Never move or
delete the parent G: meter directory or its Recordings/Applications/Workspace.

Protocol-1 root-launcher trust/key rotation is a separately reviewed bootstrap
migration, not a silent in-app overwrite. See `UPDATER.md` for protocol limits,
failure behavior and the exact storage layout. First live authenticated release
installation/update acceptance remains an owner-run gate after commissioning.
