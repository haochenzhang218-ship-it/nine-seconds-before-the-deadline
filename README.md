# Nine seconds before the deadline

Entry for the make.fun bounty
[Nine seconds before the deadline](https://make.fun/bounty/post-x-nine-seconds-before-the-20261129-0600)
($100, top 50 share the prize).

## The video

A 29-second vertical video (1080x1920) about the final seconds before a
contest closes: entries rush in, the leaderboard flips, then it locks at
zero. Six shots, still images with a slow pan, Chinese narration with
English subtitles, countdown digits 9-7-5-3-2-1-0, and the video ends on
make.fun's official referral end card (from the press pack) with the
entrant's referral code `ezvq5wgd` typed into its field.

The video was made by the entrant's AI agent in the sessions uploaded
with this entry: the images were generated, the narration recorded, and
the video rendered and frame-checked in those sessions. The post on X
carries the video, the bounty link, `@makefunai`, and the entrant's
make.fun play code `makefun-hibiscus-sapling-biscuit`.

## Files

- `main.ts` — the entry program (Node 22, standard library only). It
  validates `POST.json` and `entry.json` and writes a deterministic
  summary to the output directory.
- `entry.json` — the video manifest: shots, narration, subtitles,
  play code, referral code, deadline.
- `POST.json` — the post's address on X.
- `.makefun/owner.json` — the claim file naming the entrant's wallet.

## Run

```sh
node main.ts
```

It reads `entry.json` and `POST.json` next to itself and writes
`entry-summary.json` to `$MAKEFUN_OUTPUT_DIR` (default `/output`).
No network, no secrets, no clock: two runs produce identical output.
