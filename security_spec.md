# Security Specification — مِشْكَاة | MISHKAT

## Phase 0: Data Invariants

1. **Private User Profile Isolation**: A document at `/users/{userId}` can only be read, created, updated, or deleted by the verified user whose `request.auth.uid == userId`. No listing of `/users` is permitted.
2. **Personal Relatives & Logs Ownership**: Documents under `/users/{userId}/relatives/{relativeId}` and `/users/{userId}/contactLogs/{logId}` must strictly match `ownerId == userId == request.auth.uid` and `groupId == ""`.
3. **Invite-Gated Family Group Membership**: Users cannot list `/familyGroups` or `/inviteCodes`. A user may only join `/familyGroups/{groupId}/members/{memberId}` if `memberId == request.auth.uid` AND either they are atomically creating the parent `FamilyGroup` as `ownerId` (`getAfter`) OR they provide a valid `joinedWithCode` pointing to `/inviteCodes/{code}` whose `groupId == groupId`.
4. **Master Gate Membership Enforcement**: Access to `/familyGroups/{groupId}`, `/members`, `/relatives`, and `/contactLogs` requires verified membership in `/familyGroups/{groupId}/members/{request.auth.uid}` (`exists(...)`). Membership removal immediately revokes access.
5. **Strict Schema & Immutability**: Every write validates required/allowed keys (`hasAll` + `hasOnly`), string length bounds, numeric bounds, enum allowlists, regex ID validation, immutable `createdAt`/`ownerId`/`uid`, and server-enforced `request.time`.

## The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Identity Spoofing on Profile**: User A (`uid: "userA"`) attempts to create `/users/userB` with `{ uid: "userB", ... }`.
2. **Ghost Field Injection (Shadow Update)**: User A updates `/users/userA` with `{ ...validFields, isAdmin: true }`.
3. **Unverified Email Write**: User A with `email_verified: false` attempts to create a `FamilyGroup`.
4. **Privilege Escalation in Group**: Member B attempts to update their `/familyGroups/{g}/members/userB` `role` from `"member"` to `"owner"`.
5. **Group Intrusion Without Invite Code**: User C attempts to create `/familyGroups/{g}/members/userC` with a forged `joinedWithCode: "FAKE123"`.
6. **Unauthorized Group List**: User C (non-member) attempts to `list` `/familyGroups` or `/inviteCodes` to scrape family names or codes.
7. **Orphaned Relative Creation**: User A attempts to create `/familyGroups/{g}/relatives/{r}` without being a member of group `g`.
8. **Cross-Group Relative Injection**: User A (member of `g1`) attempts to create `/familyGroups/g1/relatives/{r}` with `groupId: "g2"`.
9. **Resource Poisoning (Oversized ID/String)**: User A attempts to create a relative with a 1500-char `name` or invalid ID containing `../` or spaces.
10. **Timestamp Spoofing**: User A attempts to create a relative with `createdAt` set to a client-chosen past timestamp instead of `request.time`.
11. **Immutable Field Mutation**: User A attempts to update `createdAt` or `ownerId` on an existing relative document.
12. **Cross-User Personal Log Read**: User B attempts to `get` or `list` `/users/userA/contactLogs`.
