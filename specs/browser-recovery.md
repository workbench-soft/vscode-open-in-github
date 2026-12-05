# Browser and clipboard recovery

The Open commands await VS Code's browser result. Both a rejected request and
a resolved `false` show a localized notification with **Try again** and
**Copy link**. Dismissing it performs no further action. Recovery retains the
exact validated URL, including escaped paths and selected line ranges.

A failed clipboard write opens VS Code's input box containing the full link
for manual selection. Only an acknowledged clipboard write announces success.
Native VS Code controls supply keyboard navigation, focus and screen-reader
support. The commands add no network request or dependency.

Pure interaction tests exercise success, false results, rejection, retry,
dismissal and denied clipboard access. The existing translation parity and
production packaging checks apply to every change.
