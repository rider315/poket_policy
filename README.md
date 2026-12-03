# PolicyPocket

A policy wallet and claims tracker, built with bare React Native. A customer
signs in, browses the policies they hold, opens one, raises a claim against it
with supporting documents, and follows that claim through its status timeline.

Built against React Native 0.88 with TypeScript. Android only has been
exercised; the iOS project is the untouched template.

---

## Download

[**PolicyPocket.apk**](release/PolicyPocket.apk) — install on any Android
device. It is signed with the debug keystore, so Android will ask you to allow
installs from unknown sources.

## Screens

| | | |
|:--:|:--:|:--:|
| ![Login](screenshots/01-login.png) | ![Policy list](screenshots/02-policy-list.png) | ![Search](screenshots/03-search.png) |
| Login | Policy list | Search by policy number |
| ![Filter](screenshots/04-filter.png) | ![Policy detail](screenshots/05-policy-detail.png) | ![Validation](screenshots/06-claim-validation.png) |
| Filter by status | Policy detail | Form validation |
| ![Claim form](screenshots/07-claim-form.png) | ![Claims list](screenshots/08-claims-list.png) | ![Claim detail](screenshots/09-claim-detail.png) |
| Raise a claim | Claims with timeline | Claim status |

## Demo credentials

```
email     demo@policypocket.in
password  pocket@123
```

The login screen shows these on a hint card with a **Fill these in** button, so
there is nothing to look up.

---

## What it does

| Requirement | Where it lives |
| --- | --- |
| Mock login with hardcoded credentials | `src/api/mockApi.ts` (`signIn`, `DEMO_CREDENTIALS`), `src/screens/LoginScreen.tsx` |
| Logout that clears state | `src/context/AuthContext.tsx` + `src/navigation/RootNavigator.tsx` |
| Policy list from a mock API | `src/api/mockApi.ts`, `src/screens/PolicyListScreen.tsx` |
| Search by policy number | `PolicyListScreen` (`visiblePolicies`) |
| Filter by Active / Expired / Cancelled | `PolicyListScreen` + `src/components/ChipSelector.tsx` |
| Policy detail screen | `src/screens/PolicyDetailScreen.tsx` |
| Raise claim: type, incident date, description | `src/screens/RaiseClaimScreen.tsx` |
| Attach 1-3 documents, show thumbnail / name / size | `src/utils/documentPicker.ts`, `src/components/DocumentTile.tsx` |
| Claims list with a status timeline | `src/screens/ClaimsListScreen.tsx`, `src/components/ClaimTimeline.tsx` |

Three claims are seeded so the timeline can be seen in every state without
submitting anything first: one under review, one approved, one rejected.

---

## Running it

Requirements: Node 22+, JDK 17+, the Android SDK, and an emulator or a device
with USB debugging on.

```bash
git clone https://github.com/rider315/poket_policy.git
cd poket_policy
npm install          # once
npm start            # Metro, in one terminal
npm run android      # build and install the debug app, in another
```

Gradle needs to know where the Android SDK is. Opening the `android` folder in
Android Studio writes that file for you; otherwise set `ANDROID_HOME`, or
create `android/local.properties` yourself with a single line:

```
sdk.dir=/absolute/path/to/Android/Sdk
```

It is deliberately not in the repository, since the path differs per machine.

To produce a release APK:

```bash
cd android
./gradlew assembleRelease
# android/app/build/outputs/apk/release/PolicyPocket.apk
```

That builds native code for all four ABIs at once, which needs a fair amount
of memory. On a machine with 8GB or less, build the two architectures that
actually matter and keep Gradle to one worker:

```bash
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64 --max-workers=1
```

`arm64-v8a` covers modern physical devices and `x86_64` covers the emulator.

Other scripts:

```bash
npm test             # Jest unit tests
npm run lint         # ESLint
npx tsc --noEmit     # TypeScript
```

The release build is signed with the debug keystore that ships with the
template. That keeps the repository free of signing secrets and the APK still
installs on any device; a real release would swap in its own keystore.

---

## How it is put together

```
App.tsx                     providers only: safe area + auth
src/
  api/
    mockData.ts             the canned policies, claims and user
    mockApi.ts              async functions that stand in for a backend
  context/
    AuthContext.tsx         the signed-in user, sign in and sign out
    ClaimsContext.tsx       the claims list while signed in
  navigation/
    RootNavigator.tsx       login screen or app, depending on the session
    AppNavigator.tsx        two tabs, each with its own stack
    types.ts                route names and their parameters
  screens/                  one file per screen
  components/               the shared building blocks
  hooks/useAsync.ts         loading / data / error for any async call
  utils/                    formatting, date input, timeline, picker wrapper
  theme/                    colours, spacing, type scale, status tones
  types/index.ts            the domain model
```

### Navigation

```
Login  (no navigator: it is the whole screen while there is no user)
   |
   +-- Policies tab : Policy list -> Policy detail -> Raise a claim
   +-- Claims tab   : Claims list -> Claim status
```

Each tab keeps its own stack so the back button behaves the way a customer
expects. Submitting a claim hops across to the Claims tab and opens the new
claim, which is what the parent navigator in `RaiseClaimScreen` is for.

### The mock API

`mockApi.ts` is the only module that touches `mockData.ts`. Every function is
`async` and resolves after a few hundred milliseconds, so the screens have to
handle loading and error states exactly as they would against a real server.
Reads are deep-copied, so no screen can mutate the canned data by accident.
Swapping in real HTTP calls means rewriting that one file.

### Logout clearing state

`ClaimsProvider` is mounted *inside* the signed-in branch of
`RootNavigator`. When `user` becomes `null` the navigator, the provider and
every claim raised during the session are unmounted together. Nothing is
written to disk either, so there is no reset code to forget and nothing left
behind for the next person who signs in.

### The status timeline

A claim stores only the events that actually happened:

```
Submitted -> Under review -> Approved | Rejected
```

`utils/claimTimeline.ts` turns that history into a fixed list of three steps,
each marked `done`, `current`, `pending` or `rejected`. `ClaimTimeline` then
only decides how those steps look, which is why the same component renders both
the three-dot strip on each claim card and the vertical version with timestamps
and notes on the claim detail screen.

A newly submitted claim moves itself from **Submitted** to **Under review**
after eight seconds (`REVIEW_PICKUP_DELAY_MS` in `ClaimsContext`). That is
purely so the timeline visibly progresses during a demo; the timer is cleared
when the provider unmounts.

### Documents

`@react-native-documents/picker` handles both paths: **Photos and images**
filters the picker to `image/*`, **Files and PDFs** allows anything. One native
dependency covers both, instead of adding a separate image picker.

`utils/documentPicker.ts` wraps it so the screen never sees picker response
shapes or error codes: results come back as `ClaimDocument` objects and a
cancelled picker is simply an empty array, not an error. `DocumentTile` shows a
real thumbnail for images and falls back to a file-type chip for anything else,
which is also what the seeded claims get, since they have no device URI.

### Form validation

`RaiseClaimScreen` validates on submit and collects every problem at once, so
all the errors appear together rather than one at a time: a claim type must be
chosen, the incident date must be a real date that is not in the future, the
description needs at least 20 characters, and between 1 and 3 documents must be
attached.

The incident date is a typed `DD/MM/YYYY` field with slashes inserted as you
type, plus **Today** and **Yesterday** shortcuts. That avoids a second native
dependency for a date picker; `utils/dateInput.ts` holds the formatting and the
validation, including rejecting dates like 31/02.

---

## Tests

`npm test` covers the parts with real logic rather than the rendering:

- `__tests__/claimTimeline.test.ts` — the three stages, the `current` marker
  moving along, and the Approved / Rejected labelling.
- `__tests__/formatting.test.ts` — Indian digit grouping, file sizes, date
  parsing including invalid and future dates.

---

## Notes and shortcuts

- There is no persistence. A session lives in memory, which suits a demo and
  makes "logout clears state" straightforward.
- Dates are parsed by hand from `YYYY-MM-DD` rather than through `new Date()`,
  so a displayed date never shifts by a day because of the device time zone.
- Claims can only be raised on an **Active** policy. An expired or cancelled
  policy shows the reason in place of the button.
- Tab bar icons are text glyphs, so the app pulls in no icon library.
